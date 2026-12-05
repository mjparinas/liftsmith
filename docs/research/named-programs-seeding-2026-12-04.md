# Named programs gap: seeding the routine library and coach programs

Research only (4 December 2026). No production catalogues, paywalls or decision docs were changed. Companion audit: [competitor-audit-2026-12-04.md](competitor-audit-2026-12-04.md) and [competitor-audit-2026-12-04.xlsx](competitor-audit-2026-12-04.xlsx).

**Assumption (default):** close the gap by seeding the two containers that already ship — the **routine library** (single-day templates + SEO pages) and **coaches' programs** (multi-week plans + website checkout) — not by inventing a third “program marketplace” product or by racing Boostcamp’s UGC volume.

---

## 1. What Liftsmith has today

### Built-in programs (`src/lib/programs.ts`, [programs.md](../decisions/programs.md))

**Count: 10** (8 fixed + 2 adaptive splits).

| Id | Display name (en) | Kind | Tier | Days/wk | Based on (credit text) | Search aliases (`aka`) |
|---|---|---|---|---:|---|---|
| `classic-5x5` | Classic 5×5 | fixed | free | 3 | Bill Starr / StrongLifts 5×5 | 5x5, StrongLifts 5x5, SL 5x5 |
| `novice-3x5` | Novice 3×5 | fixed | free | 3 | Starting Strength | Starting Strength, SS, 3x5 |
| `5x5-plus` | 5×5 plus arms | fixed | free | 3 | Ice Cream Fitness | ICF 5x5, ICF |
| `ramping-5x5` | Ramping 5×5 | fixed | free | 3 | Madcow / Bill Starr | Madcow 5x5, Madcow |
| `tiered` | Tiered progression | fixed | free | 4 | GZCLP | GZCLP, GZCL |
| `waves` | Training max waves | fixed | free | 4 | 5/3/1 + Boring But Big | 5/3/1, 531, Wendler, BBB |
| `calisthenics` | Bodyweight skills | fixed | free | 3 | r/bodyweightfitness RR | Recommended Routine, BWF RR |
| `dumbbell-full-body` | Dumbbell full body | fixed | free | 3 | original (`own: true`) | dumbbell full body |
| `ppl` | Push / pull / legs | split | **Pro** | 6 | classic split → adaptive | PPL, push pull legs |
| `upper-lower` | Upper / lower | split | **Pro** | 4 | classic split → adaptive | upper lower, UL |

**Free vs Pro ([money.md](../decisions/money.md)):** every **fixed** program is free; **adaptive** daily planning and the two **splits** are Pro. Free lifters also get one adaptive workout a week. The default free plan fits the gym (`freeProgramFor`): classic 5×5 if barbell+rack+bench, else dumbbell full body, else bodyweight skills.

**Depth:** fixed programs carry real progression engines (hit/miss, waves, tiers, ladders). Splits hand muscles to the adaptive generator (RIR blocks, deloads, readiness). Public `/programs/<id>/` pages and printable PDFs already exist ([printable-plans.md](../decisions/printable-plans.md)).

**Naming policy (already enforced):** trademarked names are never the program title; credits live in info text; the picker says names belong to their owners; `programs.test.ts` rejects titles matching Starting Strength, 5/3/1, StrongLifts, Madcow, GZCL, Ice Cream. Blog/SEO rules also ban naming trademarked programs as if they were Liftsmith features (`seo.test.ts`, editorial standards).

### Routine library ([routine-library.md](../decisions/routine-library.md))

- Opt-in publish from the routine editor: title, about, goal, level, show name; **shape only** (exercises, sets, supersets, parts) — no weights/notes.
- Browse `#/library`: search, goal chips, Top/New, **Fits my gym**.
- Stars only from savers; shown from three ratings; no written reviews.
- Website: `/routines/` and `/routines/<slug>-<id>/` (server-drawn, sitemap, IndexNow). List is **noindex while empty**.
- Cap: 30 published per account. Under-18: browse/save/rate yes; publish no.
- Moderation: Friends text filter, reports → Admin (`routine`), three reports hide.
- Features page: Free (`routine-library`, added 2026-11-19).

**Gap:** the container and SEO surface exist; the catalogue is empty until people publish. Empty library = no discovery flywheel and noindex list page.

### Coaches' programs ([coach-programs.md](../decisions/coach-programs.md))

- Coach turns 1–7 routines into a multi-week program (phases, week layout, Auto-arrange, coach reps built).
- Free or paid ($1–500); **website checkout only** (store rule). Apps show free programs + owned paid ones only.
- Up to 20 programs per coach; adults only list; under-18s can take free, cannot buy.
- Public `/coach-programs/` and `/coach-programs/<slug>-<id>/` with `Course` schema and ratings after three verified reviews.
- Making programs needs coaching (Pro); getting programs is free for lifters.
- Features page: `coach-programs` (both), public SEO pages listed separately.

**Gap:** marketplace UX is built; inventory depends on coaches listing. Without seed inventory, “Browse coaches' programs” and the public index look empty.

### How the three layers differ (important for seeding)

| Layer | What it is good for | Progression | SEO surface | Solo-dev cost to add one |
|---|---|---|---|---|
| Built-in fixed | Famous structures that need **engine rules** (waves, misses, % of TM) | Encoded in `programs.ts` | `/programs/` + PDF | High (engine + 10 languages + tests + PDF) |
| Routine library | Named **single-day** templates, equipment variants, “full body / PPL day” searches | Lifter’s own progression after save | `/routines/` | Low (publish as Liftsmith/staff account) |
| Coach programs | Named **multi-week** blocks, hypertrophy cycles, equipment tracks | Phases / weekdays / optional coach reps | `/coach-programs/` | Medium (build week + list as coach account) |

---

## 2. Competitor benchmark (named programs / templates / creators)

Sources: [competitor audit](competitor-audit-2026-12-04.md) (4 Dec 2026) plus public pages checked the same day.

| Product | Named / catalog posture | Depth | UGC vs official | Search / SEO | Customer pain (audit sample) |
|---|---|---|---|---|---|
| **Boostcamp** | **14,839** programs claimed; **130+** coach; Apple “11,000+”. Featured: nSuns (~44k athletes), GZCLP (~40k), PHUL, Reddit PPL, Candito, etc. | Full multiweek with progression encoded; fork/build/generate | Mostly **UGC**, curated coach row on top | Strong: `/programs` finder, filters (level, goal, days, equipment), author + rating + athlete count | Paywall on tools/analytics; crashes; friction building programs (147/500 low-star) |
| **StrengthLog** | **200+** programs+workouts combined; free basics, Premium advanced | Own-branded programs (Beginner Barbell, PPL, powerlifting) with guides; credits SS/SL as alternatives without shipping them as titles | **Official editorial**, not open UGC dump | Strong: `/training-programs/` + long guides per program | Saved-template limits, navigation after redesign (54/500) |
| **StrongLifts** | **~9** named families; owns the 5×5 brand | Deep progression + free spreadsheets outside the app | First-party | Program guides → paid automation | Extreme paywall backlash among 1–2★ (364/500 mention paywall) |
| **Hevy** | Free library of splits/workouts; total undisclosed; shareable routines; Trainer builds a plan | Templates + coach assign; user supplies much of progression | Mix of presets + user share | Exercise directory SEO; less “named program” brand than Boostcamp | Few low-star; social feed / privacy friction |
| **Strong** | User templates; 3 custom routines on Free; presets undisclosed | Logbook-first; user chooses program | User-built | Weak program SEO vs StrengthLog/Boostcamp | Template caps, sync/watch (117/500) |
| **Fitbod / Gravl / Alpha Progression / Gymverse** | Generated sessions; finite “named program” catalogue secondary or undisclosed | Adaptive engines, not classic named templates | First-party generated | Content/SEO around exercises and brand, not GZCLP-style names | Paywall + “program didn’t fit my gym/preferences” |
| **Ladder** | **20** named coach teams; weekly drops | Coach-led multiweek series + audio | Official coaches | Team discovery, not spreadsheet programs | Small negative sample |
| **Caliber** | **120+** coach-designed Plus plans | Structured plans + human coaching upsell | Official coaches | Education + circles | Paywall on formerly free bits |
| **JustGains** | Sitemap: **62** programs, **78** workouts (+ huge exercise/recipe SEO) | Creator programs + Forge generator | Creator economy (76% of gross sub revenue claimed) | Broad public catalogue before signup | Too few reviews to judge |
| **JEFIT** | Built-in + user + generated; public plan total unverified | Bodybuilding-heavy library | Mix | Exercise + public programs | Paywall, promos, sync |
| **Liftosaur** (boundary) | **50+** built-in scriptable routines | Progression scripts | First-party scripts | Niche power-user SEO | Not fully audited |
| **TrainHeroic** (boundary) | Coach marketplace | Coach distribution | Coaches | Marketplace SEO | Not fully audited |

**What “winning” looks like for named programs**

1. **Searchable names people already know** (Boostcamp) *or* **own-branded equivalents with educational SEO** (StrengthLog).
2. **Progression already written in**, not “here’s a list of exercises.”
3. **Filters that match gym life:** level, goal, days/week, equipment (Boostcamp’s web finder; Liftsmith already has Fits my gym on routines).
4. **Social proof:** ratings + “athletes on this program” (Boostcamp); Liftsmith has stars/saves but empty until seeded.
5. **Free library → paid tools** conversion (Boostcamp, StrengthLog) — not paywalling the classic templates themselves (StrongLifts’ recent reviews show the risk of that path).

**What customers complain about that seeding must not recreate**

- Paywalling programs or history people thought they had (StrongLifts, Boostcamp analytics, Gymverse).
- Giant catalogues that are hard to choose from (Boostcamp’s own weakest-fit note).
- Plans that ignore equipment (Fitbod/Gravl programming-fit complaints).
- Template caps that punish free users who want a four-day split (Strong).

---

## 3. Search demand and IP risk

### Relative US search interest (Google Trends via PasteLift, 30 Nov 2025 – 28 Nov 2026)

Indexed as multiples of searches containing “strength training” ([PasteLift Training Trends](https://get.pastelift.com/training-trends)). Relative interest only — not absolute monthly volume.

| Term | vs “strength training” | Implication for Liftsmith |
|---|---:|---|
| full body workout | 0.19× | Generic slot >> any brand name. Seed many full-body variants (barbell, DB, machine, home). |
| starting strength | 0.06× | Highest **named** program in their set. Already covered structurally as Novice 3×5 — discovery must still answer the search without using the mark as title. |
| push pull legs | 0.04× | High. Pro split exists; seed free routine/coach-program **templates** so free lifters aren’t empty-handed on SEO. |
| upper lower split | 0.04× | Same as PPL. |
| arnold split | 0.02× | Worth a Liftsmith-named hypertrophy week in coach programs / library. |
| bro split | 0.01× | Lower; optional. |
| phul | 0.01× | Powerbuilding slot — original Liftsmith “upper/lower strength+size” program. |
| stronglifts / 5x5 workout | 0.01× | Covered by Classic 5×5. |
| german volume training / gzclp | ~0.00× | Niche but high intent among serious lifters; Boostcamp athlete counts show in-app demand can exceed Trends for GZCLP/nSuns. |

**Not in PasteLift’s measured set (still high intent elsewhere — treat as guess unless re-measured):** 5/3/1, nSuns, Reddit PPL, Candito, PHAT, “beginner workout program”, “dumbbell only program”, “hypertrophy program”. Historical Trends comparisons (Outlift, 2020) put Starting Strength > StrongLifts ≈ 5/3/1 among branded strength programs; treat as dated.

**Boostcamp in-app popularity (vendor site, checked Dec 2026)** as a demand proxy among lifters who already want a program app: nSuns ~44k, GZCLP ~41k, PHUL ~34k, Reddit PPL ~26k, Bromley KONG ~21k, Nuñez UL ~19k, Candito 6-week ~13k. That is **selection among people who opened Boostcamp**, not general web search — but it shows which named slots convert once someone is shopping for a program.

### Trademark / IP (do not treat as legal advice)

| Mark / work | Liftsmith stance today | Risk if used as first-party **title** |
|---|---|---|
| STARTING STRENGTH | Descriptive title “Novice 3×5”; credit in basedOn | High — known mark; keep off titles, ads, blog feature names |
| JIM WENDLER 5/3/1 | USPTO live registration (Reg. 6,758,948; classes 9 & 16 incl. fitness software) | High — covers downloadable training software |
| STRONGLIFTS | Descriptive “Classic 5×5”; credit | High for title/UI; competitor app brand |
| Madcow, GZCLP, Ice Cream Fitness | Descriptive titles; credits; test forbids some strings in names | Lower registration signal in prior internal check; still avoid passing off |
| Methodology / set–rep schemes | Engines implement public structures | Generally safer when described in own words + credit; copying book prose/cues is not |

**Safe pattern (already used for built-ins):** descriptive Liftsmith name → “Based on …” in about text → picker disclaimer → never claim affiliation. For SEO landing pages, target **generic** queries (“3 day beginner barbell program”, “push pull legs workout”) and answer them with original Liftsmith-named content; mention famous names only where editorial/comparison policy already allows (and never as if they are Liftsmith features).

**Positioning rule reminder:** original app — do not use rival app names in UI/marketing as Liftsmith features; exercise names and cues stay original.

---

## 4. Seeding strategy options

### A. Expand first-party built-in engines

**Pros:** deepest progression; already in Settings › Program; printable PDFs; free tier story.  
**Cons:** each new fixed program is expensive (engine, locales ×10, tests, PDF regen); Pro story is adaptive, not “more spreadsheets”; trademark pressure rises if names chase search.  
**Fit:** only for structures that **cannot** be expressed as routines + coach phases (true % waves, complex miss rules). Liftsmith already covers the main ones.

### B. Seed the routine library (recommended primary for volume)

**Pros:** low cost; Fits my gym; `/routines/` SEO; free for everyone; remix/share path already exists; matches Hevy-style template discovery without claiming 14k UGC.  
**Cons:** one day at a time (not a 12-week block); ratings start at zero; empty list is currently noindex; need a trusted publisher identity (“Liftsmith” / official account).  
**Fit:** day templates — Push day, Pull day, Legs, Full body A/B, DB-only, machine-only, hotel/minimal, timed/core finishers.

### C. Seed coaches' programs (recommended primary for multiweek)

**Pros:** weeks, phases, deloads, goals, public `/coach-programs/` Course schema, ratings, free+paid; matches StrengthLog/Caliber “official plans” and Boostcamp’s coach row without open UGC.  
**Cons:** needs a coach (or staff) account with coaching entitlement; paid ones web-only to buy; apps hide unowned paid; under-18 rules; quality bar is on Melvin.  
**Fit:** 4–12 week named blocks — beginner barbell block, hypertrophy UL, PPL 6-day, powerbuilding, return-from-layoff, home DB 8-week.

### D. Recruit external coaches to list

**Pros:** authentic authors; marketplace network effects; aligns with JustGains/TrainHeroic economics without inventing new payout plumbing (Stripe Connect already).  
**Cons:** cold start; coaches need a reason (audience, free listing tools already exist); quality variance; not a week-one fix.  
**Fit:** Phase 2 after official seed proves pages get traffic and saves.

### E. Open UGC race (Boostcamp clone)

**Pros:** catalogue number goes up fast.  
**Cons:** moderation, junk, discovery failure, brand risk, under-18 edges, and Boostcamp already owns that wedge with 14k programs and Reddit distribution. Audit notes selection difficulty as Boostcamp’s weak fit.  
**Fit:** **Do not do this** as the strategy. Keep organic publish on; don’t optimize for volume.

### Tradeoff summary

| Option | Time to first useful catalogue | Quality control | SEO upside | Solo-dev burden | Recommend? |
|---|---|---|---|---|---|
| A Built-in engines | Slow | High | Medium (already have pages) | High per item | Only for rare engine gaps |
| B Routine library seed | Fast | High if Melvin-authored | High once de-noindexed | Low–medium | **Yes — Phase 1** |
| C Coach program seed | Medium | High | High | Medium | **Yes — Phase 1** |
| D Recruit coaches | Slow then compounding | Medium | High | Low code / high BD | Phase 2 |
| E Mass UGC | Fast junk | Low | Noisy | High moderation | **No** |

---

## 5. Recommended seeding plan

### Product decision (default)

1. **Do not add a third container.**  
2. **Do not chase 14,000 programs.** Target a **StrengthLog-shaped** curated shelf (order ~100–200 discoverable items over a year), not a Boostcamp-shaped dump.  
3. **Keep built-ins ≈10** unless a structure truly needs a new engine (candidate later: a free “simple PPL template” is better as coach program + library days than a third Pro split).  
4. **Official seed identity:** one Liftsmith staff/coach account publishes official free coach programs; the same or a companion account publishes official library routines marked as Liftsmith (show name on).  
5. **All seed content free at first** so Android/iOS discovery isn’t gutted by store rules; paid coach programs come later from real coaches.

### Phase 0 — plumbing (≈2–4 solo-dev days)

Guess: small product work, not content.

- Official publisher account(s) + “Official” badge in library / coach program lists (if missing, a short filter chip “From Liftsmith” is enough).
- Ensure `/routines/` indexes once N≥1 (already: noindex while empty).
- Staff checklist: equipment tags accurate (Fits my gym), print pages for any coach program that should print, IndexNow after publish.
- Optional: seed script that inserts library/coach rows from checked-in JSON (keeps quality review in git) — only if manual publish through the app is too slow; **do not** bypass text filter / teen rules.

### Phase 1 — shelf that answers search (≈3–5 weeks part-time content + light eng)

**Targets**

| Surface | Count | Mix |
|---|---:|---|
| Routine library (official) | **40–60** days | Full body × equipment; PPL ×3; UL ×2; Arnold-ish; machine; hotel; finishers |
| Coach programs (official, free) | **12–20** | 4–12 week blocks covering beginner barbell, DB-only, home/pull-up, hypertrophy UL, PPL 6-day, powerbuilding, return-to-training, women’s strength (same lifts, different framing if desired), time-crunched 3-day |
| Built-in engines | **0 new** | Document mapping from famous searches → existing ids |

**IP-safe naming examples (illustrative)**

| Search intent | Ship as | Do not title |
|---|---|---|
| Starting Strength | keep Novice 3×5; SEO guide “Beginner 3×5 barbell program” | “Starting Strength” |
| StrongLifts / 5×5 | Classic 5×5 + library “Barbell full body 5×5 A/B” | “StrongLifts” |
| 5/3/1 | Training max waves + coach program “Four-week training-max cycle” | “5/3/1” / “Jim Wendler” |
| GZCLP | Tiered progression + “Three-tier beginner progression (8 weeks)” | “GZCLP” as product name |
| nSuns | original “High-frequency training-max week (4–6 days)” if worth the effort | “nSuns” |
| Reddit PPL | “Six-day push pull legs (hypertrophy)” coach program | “Reddit PPL” |
| Full body / DB only | many library + “Dumbbell full body” built-in | — |

**Effort estimate (solo developer who also writes the workouts)**

| Work | Hours (guess) |
|---|---:|
| Phase 0 badge/filter + account | 8–16 |
| 50 library routines (exercise picks, equipment, copy, publish) | 25–40 |
| 15 coach programs (weeks/phases, about text, list) | 30–50 |
| SEO titles/descriptions / features blurb if needed | 4–8 |
| **Phase 1 total** | **≈70–110 hours** |

That is roughly **2–3 focused weeks** or **~1.5–2 months** evenings — far less than building new engines or moderating UGC.

### Phase 2 — authors (ongoing)

- Invite 5–10 coaches who already use trainer mode to list **one free** program each (templates Upper/Lower and PPL already in the builder).
- Feature them on `/coach-programs/` and site footer; no revenue share change required for free listings.
- Success metric: ≥30 third-party listed programs within a quarter **without** paying for junk volume.

### Phase 3 — light UGC (only after shelf works)

- Keep organic routine publish.
- Add discovery polish: “Official” first, then Top, then New; maybe goal landing pages.
- Still no gamified “publish 100 routines” push.

### What NOT to do

- Do **not** clone Boostcamp’s UGC volume or advertise “thousands of programs” before quality exists.
- Do **not** put trademarked names on program tiles, App Store screenshots, or What’s new.
- Do **not** move classic fixed programs behind Pro (audit: paywall rage is the #1 low-star theme across strength apps).
- Do **not** invent a fourth “template” store separate from library + coach programs.
- Do **not** seed paid programs first on a cold catalogue (apps can’t show them; web conversion will be tiny).
- Do **not** expand built-in engines just to inflate the “~10 vs 200” comparison — that metric mixes different product types; answer with **discoverable named plans across all containers**.

### Success metrics (90 days after Phase 1 ships)

- `/routines/` and `/coach-programs/` indexed; organic landings on generic program queries (Search Console).
- Saves of official library items; Follow/Get on official coach programs.
- Setup / Programs picker: fewer dead-ends for “I searched for PPL/full body” (qualitative + any future in-app search).
- No increase in trademark complaints; still green `programs.test.ts` / `seo.test.ts` rules.

---

## 6. Short recommendation

The named-programs gap is real against Boostcamp (14k) and StrengthLog (200+), but Liftsmith already chose the right architecture: **engines for a few classics, library for days, coach programs for blocks**. Fill those shelves with **~50 official routines and ~15 free multi-week Liftsmith programs** under descriptive, IP-safe names that map to what people search (full body, Starting Strength–like novice linear progression, PPL, upper/lower, hypertrophy). Keep built-ins at ~10. Recruit coaches second. Do not chase UGC volume. Estimated solo effort for Phase 1 is on the order of **70–110 hours**, mostly content, not new product surface.

---

## Sources

- Repo: `src/lib/programs.ts`, `src/locales/text/pgm.ts`, `src/lib/programs.test.ts`, `docs/decisions/programs.md`, `routine-library.md`, `coach-programs.md`, `printable-plans.md`, `money.md`, `src/content/features.ts`, `src/server/routineLibrary.ts`
- [competitor-audit-2026-12-04.md](competitor-audit-2026-12-04.md) (store ratings, catalog claims, review coding)
- [Boostcamp programs](https://www.boostcamp.app/programs), [Boostcamp features](https://www.boostcamp.app/features) (counts, popular programs, filters)
- [StrengthLog training programs](https://www.strengthlog.com/training-programs/) (editorial catalogue shape)
- [PasteLift Training Trends](https://get.pastelift.com/training-trends) (US Trends relatives, Dec 2026 snapshot)
- [Outlift program popularity](https://outlift.com/most-popular-exercise-routines/) (dated Trends narrative for SS / SL / 5/3/1)
- USPTO / secondary: Jim Wendler 5/3/1 Reg. 6,758,948 (Trademarkia / Markinton summaries) — confirm on USPTO.gov before any naming change
- Liftsmith prior trademark note in `docs/decisions/programs.md` (2026-11-09)

*Guesses are labeled. Not legal advice.*
