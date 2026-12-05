# One strength number a lifter can quote

Exploration for Melvin, 2026-12-04. Branch `strength-score-exploration`. Not a ship: decision-ready maths and UX, plus a tiny pure-function spike.

**Verdict up front:** Liftsmith already has the number. `strength()` in [`src/lib/strength.ts`](../../src/lib/strength.ts) returns a free 0–100 overall (50 = typical intermediate for body weight), shown mid-Progress as “Strength score” and beside fitness age. Rivals (Gravl, Boostcamp, Caliber) lead with a similar idea. The gap is **lead placement, shareability, and a clear “bring up X” action** — not inventing a second scoring system that fights XP/level or DOTS.

---

## 1. Inventory: inputs we already have

### Estimated maxes (the one source for lift strength)

| Piece | Where | Notes |
| --- | --- | --- |
| Per-set e1RM | `estimate()` in [`e1rm.ts`](../../src/lib/e1rm.ts) | Brzycki/Epley/Mayhew/Wathan blended with Marzagao 2026 |
| Today’s max | `oneRm()` in [`onerm.ts`](../../src/lib/onerm.ts) | Best 3 sessions in 180 days, quality + 6-week half-life + detraining |
| Setup maxes | `profile.knownMaxes` | Used by `oneRm` until logged sets exist; **strength score ignores them** (logged only) |
| Body weight | `profile.bodyweight` + weigh-in events | DOTS / lift comparison use `currentKg()`; **strength score today reads `profile.bodyweight` only** (gap vs one-source rule) |
| Age / sex | `profile.birthYear`, `profile.sex` | Age factor optional (Settings-adjacent delight switch); sex factor always when female |

### Standards the score already uses

- Per-exercise intermediate working load: `Exercise.start` × body weight → `standardMax` = `estimate(start × bw, 12)`.
- Examples at 80 kg: bench standard ≈ 85 kg e1RM, squat ≈ 107, deadlift ≈ 123.
- Score curve: `scoreOf(ratio) = round(100 × (1 − 2^(−ratio)))` → ratio 1 → **50**, 2 → **75**, 3 → ~88.
- Percentile twin: log-normal around the intermediate (`percentileOf`), labelled in copy as an estimate from typical standards, **not** other users.
- Real-lifter tables exist separately: morning cron → `strength_standards` for squat / bench / deadlift / OHP by sex and BW band ([`server/standards.ts`](../../src/server/standards.ts)). Public `/strength-standards/` and exercise-page comparison. **Not yet wired into the overall score.**

### Surfaces that already show related numbers

| Surface | What | Free / Pro |
| --- | --- | --- |
| Progress › Strength score (`StrengthCard`) | Overall 0–100, per-muscle bars, twins percentiles | Free (money.md) |
| Body › Health › fitness age | VO₂-based fitness age; **links to** strength score | Free |
| Tools › Strength | DOTS / Wilks / IPF GL from S/B/D | Free tool |
| Exercise page | e1RM + standards ladder (`liftComparison`) | Free; charts Pro |
| Awards / level / XP | Engagement, not relative strength | Free; unlock gates apply |
| Lift mastery stars | Sets logged per exercise | Free |
| Share cards | Per-stat `ShareStat` for maxes / PRs | **No ShareStat for overall strength score today** |

### How often it updates

Derived on read from events (same offline-first pattern as recovery, XP, etc.). No stored score. Window = last **180 days** of logged loaded lifts with `start > 0`. Bodyweight-load exercises (`load === "bodyweight"`, e.g. pull-ups) are excluded.

### What’s thin or missing for some lifters

| Case | Today |
| --- | --- |
| Brand-new / no loaded sets | `overall === null` → card hidden |
| Setup maxes only | Ignored until first logged sets |
| Bodyweight-only gym | Usually null (pull-ups/dips don’t count) |
| Machines-only | Machines with `start > 0` count (unlike Gravl’s BB/DB-only list) |
| Under-18 | Score still computes; public standards never ingest them |
| Injury-mode light sets | `injuryPct` sets already out of `oneRm` |
| Incomplete big three | Score still shows from whatever loaded lifts exist (muscle-weighted) |
| Sex unset | Male-like standards (no sex factor); DOTS tool asks for sex |

### Parallel systems (do not fight them)

- **XP / level / leagues:** volume of training + PRs via plain Epley in `derive` / `game`. Explicit decision to keep PRs/XP off the Marzagao blend ([stats-and-recovery-map.md](../decisions/stats-and-recovery-map.md)). Strength score must stay a **relative-strength readout**, not another XP meter.
- **DOTS:** absolute powerlifting total × BW polynomial; needs all three of squat, bench, deadlift. Lives in Tools.
- **Fitness age:** cardio VO₂, not lifting. Already sits beside the strength score on purpose ([FITNESS_AGE.md](../FITNESS_AGE.md)).

---

## 2. Competitor patterns (light)

Sources: [competitor-audit-2026-12-04.md](./competitor-audit-2026-12-04.md) (copied into this branch’s `docs/research/` for the explore), plus first-party help pages. Unstated details marked **guess**.

### Gravl — “Strength Score”

- **Meaning:** how strong you are for your size (relative).
- **Scale:** open-ended levels (Starter 1–49 … Olympic 300+); not capped at 100.
- **Build:** best lift per exercise in **3 months** → e1RM vs sex/BW standards → average within muscle → average of muscles. Needs **≥3 workouts** before a total.
- **Lifts:** fixed barbell/dumbbell list only (machines out). Glutes added 2026.
- **Sex:** women’s standards ~65% upper / ~90% legs of men’s (**published**).
- **BW cap:** standards stop rising above 100 kg men / 63.5 kg women.
- **Action UX (strong):** Focus muscle, Expiring soon, Opportunities (points a new best could add), weekly delta breakdown, friends rank.
- **Hide:** exact standard tables beyond examples; age mentioned in older DE help, less so in current EN summary (**guess:** age soft-factor or marketing).

### Boostcamp — “Strength Score”

- **Meaning:** 0–100 how strong for BW, sex and age.
- **Build:** best lift in **five patterns** (squat, deadlift, horizontal press 25% each; vertical press + pull 12.5% each), each scored with **DOTS**, age-adjusted, capped at 100. Needs ≥3 categories.
- **13 named lifts** across those patterns.
- **Free / Pro:** Score view free; Level / Max / Balance Pro.
- **Action:** Balance view = weak link (**Pro**).

### Caliber — “Strength Score” + “Strength Balance”

- **Meaning:** relative strength across five muscle groups (legs, chest, back, shoulders, arms), weighted by body-mass share; age/sex considered (**high-level published**, exact curve **guess**).
- **Build:** e1RM per eligible exercise → BW multiplier → muscle scores → weighted aggregate. Lookback recently ~**4 weeks**; highest-scoring eligible exercise; equipment **tiers** (BB/DB preferred over cables/machines).
- **Bodyweight plans:** do not score.
- **Action:** Strength Balance is the “what’s lagging” twin of the same maths.

### Peer contrast

| App | Leads with one number? | Relative? |
| --- | --- | --- |
| Gravl / Boostcamp / Caliber | Yes | Yes |
| Hevy / Strong | No (log + charts) | No composite |
| Liftsmith today | Has number, mid-Progress | Yes (same idea) |

Liftsmith’s maths is closest to **Gravl’s structure** (per-lift vs standards → per-muscle → overall) with a **Boostcamp-like 0–100 cap** and bands (Starting out / Novice / Intermediate / Advanced / Elite). Sex factors (~0.62 upper / 0.75 lower inverted as multipliers) sit in the same ballpark as Gravl’s 65% / 90% standards.

---

## 3. Candidate formulas

All three reuse `oneRm()` / `estimate()`. None should replace XP.

### A — Keep current `strength()` (refine presentation + action)

**One sentence:** “Your loaded lifts over the last six months, scored against a typical intermediate of your body weight (age-adjusted if you want); 50 is typical.”

| | |
| --- | --- |
| Feeds | Every logged loaded exercise with `start > 0` in 180 days |
| Missing lifts | Muscle omitted until it has a lift; overall is weighted mean of present muscles (large ×2) |
| Relative | Yes (`e1rm / standardMax(bw)`), sex + optional age |
| Cadence | Derived on read |
| Free / Pro | Free overall (already); optional Balance-style detail stays free or Pro later |
| Action | `scoreFocus()` → “Bring up {lift}” (spike below) |
| Share | Add `ShareStat` for overall + band |

**Edges:** new lifters null until a loaded set; under-18 ok locally; injury sets out; BW-only gyms weak; units via shared formatters; machines included (honest variability, unlike Gravl).

**Pros:** already shipped, tested, one source with Progress e1RMs, free, does not invent rival branding.  
**Cons:** buried; no share; no “what to do”; BW from profile not weigh-ins; standards are `Exercise.start`, not live cohort tables.

### B — Pattern / DOTS blend (Boostcamp-shaped)

**One sentence:** “A 0–100 blend of your best squat, hinge, horizontal press, vertical press and pull, each scored with the same DOTS maths as Tools › Strength.”

| | |
| --- | --- |
| Feeds | Best `oneRm` in each pattern bucket (map of existing exercise ids) |
| Missing | Need ≥3 patterns; show partial with “add a squat pattern lift” |
| Relative | DOTS (BW + sex); age factor from `ageFactor` |
| Cadence | On read |
| Free / Pro | Mirror Boostcamp: number free, balance Pro **or** keep free (Liftsmith usually keeps insights free) |

**Pros:** quotable, comparable to powerlifting culture, reuses `dots()`.  
**Cons:** **second overall number** next to today’s strength score and Tools DOTS; needs S/B/D-like coverage many gym-machine lifters lack; fights “one source per number” unless Candidate A is retired.

### C — Same shape as A, standards from real lifters when available

**One sentence:** “Same 0–100 score, but the ‘typical intermediate’ for squat/bench/deadlift/OHP is the median of opted-in Liftsmith lifters in your sex and weight band when the cell is large enough; everything else stays on `Exercise.start`.”

| | |
| --- | --- |
| Feeds | Same as A |
| Missing | Fall back to `standardMax` when `n < MIN_CELL` or offline |
| Relative | Yes; live percentiles where we have them |
| Cadence | On read; tables refresh daily on server, cached or shipped snapshot for native |

**Pros:** unique IP, aligns app score with `/strength-standards/`, strengthens “Count my lifts”.  
**Cons:** cold-start cells; offline needs a bundle; under-18 / EU opt-in already handled in cron; bigger build than A.

---

## 4. Recommended default

**Ship Candidate A as the one quotable number** — do not add B beside it.

### Naming

Keep **“Strength score”** (already in all ten languages as `x.score`). It is generic English, not a rival trademark. Avoid “Gravl score”, “Boostcamp score”, “Caliber”, “Strength Balance” as a product name. Optional kicker later: “Relative to your size” under the number (already in `x.scoreBody`).

If Melvin wants a brandier share title later, candidates that stay original: **“Relative strength”**, **“Forge rating”** — only as share-card chrome, not a second metric.

### What “approve A” means in product (still not this branch’s ship)

1. **One number:** keep `strength().overall` (fix `profile.bodyweight` → `currentKg()` so Progress weigh-ins and the score agree).
2. **Action:** show `scoreFocus` under the dial — “Bring up {name} · {gap} behind your score” with a one-tap path to that exercise or to make the muscle a priority when recovery allows. Optional coach’s note when gap ≥ 15 and the muscle isn’t already prioritized.
3. **Share:** `ShareStat` on the overall (band + number + site/invite), same pattern as maxes.
4. **Lead lightly:** Progress already pairs it with body weight; consider a compact chip on Today only after a finished workout and when overall exists — never during a set. Do **not** put a vanity sparkline on Today.
5. **Stay free** for the number + focus line (matches money.md and “insights are free”). Muscle bars can stay free; a Gravl-style history chart can wait or go Pro with other advanced stats.
6. **Later (C):** when standards cells are dense enough, swap `standardMax` for live medians on the four standard lifts only; document in decisions.

### IP / methodology notes

- Curve and bands are ours; `Exercise.start` standards are our catalogue, not a scraped rival table.
- Age factor is a rounded masters-style coefficient (documented in `strength.ts`), not a licensed formula.
- DOTS coefficients are published (Tim Konertz / OpenPowerlifting); keep them in the Strength **tool**, not as the headline app score, unless Melvin explicitly prefers B.
- Public copy already disclaims twins as model standards, not live rankings — keep that.

### Action-over-stats check

Without a focus line, the score fails “what should I do?” and is only share/motivation. With `scoreFocus` (and optionally priority / plan emphasis), it answers: **raise this lagging lift to move the number**. Sharing the band (“Intermediate · 62”) is legitimate motivation, same as a PR card.

### Spike (this branch)

`scoreFocus(report)` in [`src/lib/strength.ts`](../../src/lib/strength.ts): prefers a twin lift ≥10 points under overall, else the weakest scored lift. Covered in [`delight.test.ts`](../../src/lib/delight.test.ts). No UI, no version bump, no What’s new.

---

## 5. Short recommendation

**Approve Candidate A:** the existing strength score is the quotable figure. Next build (separate change) should (1) use `currentKg`, (2) surface `scoreFocus` + ShareStat, (3) optionally a post-workout Today chip — not a new DOTS-composite headline and not a second XP system.

Candidate C is the natural standards upgrade once real-lifter medians are stable. Candidate B only if Melvin wants to **retire** the current 0–100 muscle score in favour of a five-pattern DOTS blend.

---

## Open questions (Melvin only)

1. **Pro gate:** keep overall + focus free (recommended), or free number / Pro history+balance like Boostcamp?
2. **Today chip:** yes after a workout, or Progress + share only (stricter action-over-stats)?
3. **Bodyweight classics:** should weighted pull-ups / dips eventually count (needs a standard), or stay out like Caliber bodyweight plans?
4. **Mandatory lifts:** keep “any loaded lift” (A), or require ≥3 of 5 patterns before showing a total (more Boostcamp-like, harsher on beginners)?
5. **Live standards (C):** worth the offline/cache work this quarter, or park until `/strength-standards/` cells are denser?
6. **Naming on share cards:** keep “Strength score” or a brandier share title?
7. **Friends profile:** show the number on public/Friends profiles (adults only), or keep it private to Progress/share?
