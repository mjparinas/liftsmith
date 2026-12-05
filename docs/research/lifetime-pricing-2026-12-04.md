# Lifetime Pro pricing research

Research only (4 December 2026). No billing, entitlements, paywall or `money.md` change in this write-up.

Companion numbers: [lifetime-pricing-2026-12-04.xlsx](lifetime-pricing-2026-12-04.xlsx). Competitor baseline: [competitor-audit-2026-12-04.md](competitor-audit-2026-12-04.md) and its workbook.

## Decision Melvin can take from this page

**Offer a one-time personal Pro purchase. Do not include Coach or Coach Plus.**

| Choice | Recommendation |
|---|---|
| Sell lifetime? | **Yes** — rivals do, paywall resentment leads low-star samples, and Liftsmith already has account-bound lifetime *codes* with no product on sale ([money.md](../decisions/money.md), [marketing-and-growth.md](../decisions/marketing-and-growth.md)). |
| List price | **$129.99** once (~3.25× the $39.99 year). |
| Floor / intro | **$99.99** (~2.5× year), web-only or time-boxed; do not go below without a hard use cap. |
| What it unlocks | **Personal Pro only** (same as a yearly Pro sub): adaptive plans, recovery map, Labs, cloud connections, coaching up to Pro’s 3 clients. **Not** Coach ($199.99/yr) or Coach Plus. |
| Where to sell | **Web (Stripe) first**, then **Play + App Store** non-consumable (or RevenueCat lifetime) for parity. Prefer account-bound grant (same shape as today’s `pro_grants`) so one payment covers Android, iOS and web. |
| Family | Individual only (Hevy’s Pro is one account; Liftsmith annual Family Sharing stays on the subscription). |

**Why $129.99:** competitor lifetime packs cluster at ~2.7–3.3× their own annual price. Liftsmith’s annual is already higher than Hevy/Strong and Pro carries ongoing sync, watches and adaptive work those logbooks do not. $129.99 sits above Hevy ($74.99) and Strong Forever ($99.99), below Gymverse/Setgraph ($199.99), and is about three years of Liftsmith annual net under a 15% store cut — long enough that many real subscribers would have churned, short enough that a five-year loyalist still overpays relative to staying on yearly.

---

## 1. Competitor one-time / lifetime map

US dollars. Store lists can hold legacy and regional SKUs; treat the **headline** price as what the paywall usually shows.

| App | Annual (headline) | Lifetime / Forever | Multiple of annual | What “lifetime” appears to cover | Gotchas |
|---|---:|---:|---:|---|---|
| **Hevy** | $23.99 | **$74.99** | ~3.1× | Hevy Pro forever (Trainer, unlimited routines/history/custom exercises). [Hevy pricing FAQ](https://hevy.com/pricing): one-time; cancel any live sub after buying lifetime. | Not Family Sharing (third-party write-ups, Oct–Nov 2026). Two monthly SKUs ($2.99 / $3.99). Lifetime sales never get the first-year 50% yearly promo. |
| **Strong** | $29.99 | **$99.99** (also **$79.99** SKU listed) | ~3.3× (or ~2.7×) | Strong PRO Forever — unlimited routines + PRO tools. Legacy “Unlock Strong” / Combo Pack still restore. | Dual Forever prices on the US listing; confirm checkout price. Free still logs unlimited workouts (3 routines). |
| **Gymverse** | ~$119.99 (Hevy comparison table; Apple also lists ambiguous $14.99–$119.99 products) | **$199.99** (announced 18 Jun 2026) | ~1.7× if annual is $119.99 | Full platform + **future updates**, AI plans, watch, videos — vendor blog and [PR](https://www.prunderground.com/gymverse-launches-199-99-lifetime-membership-as-an-alternative-to-subscriptions/00385099/). | Adaptive / video product, so lifetime must fund media and AI. Low-star sample still cites paywall and lifetime-purchase friction ([audit](competitor-audit-2026-12-04.md)). |
| **Setgraph** | $59.99 | **$199.99** | ~3.3× | Lifetime Pro Membership once; monthly $9.99 also listed (US App Store / apppricer, late Nov 2026). | Closer to Gymverse’s absolute price than Hevy’s. |
| **Traq** | $24.99 | **$74.99** | ~3.0× | Unlimited routines/custom exercises; free already has logging + cloud sync ([Traq terms](https://traqworkouttracker.com/terms/)). | Same absolute lifetime as Hevy; thinner product than Liftsmith Pro. |
| **StrongLifts** | $59.99 | No true lifetime found | — | Quarter and **five-year** offers listed in the audit. | Sampled reviews: people who thought an earlier purchase was permanent later hit a subscription ([audit](competitor-audit-2026-12-04.md)). Cautionary tale for unclear “lifetime” wording. |
| Fitbod, Gravl, Ladder, Boostcamp, Alpha Progression, StrengthLog, JEFIT, SHRED, Caliber, JustGains | Various | **No lifetime product** found in the Dec 2026 audit snapshot | — | Subscription-only premium. | Paywall/value still the top coded theme for several of these. |

**Sources:** [competitor-audit-2026-12-04.md](competitor-audit-2026-12-04.md) store snapshot (4 Dec 2026); Hevy US App Store IAP list and [hevy.com/pricing](https://hevy.com/pricing); Strong US App Store IAP list; Gymverse blog 18 Jun 2026; Hevy’s [pricing comparison](https://www.hevyapp.com/hevy-pricing-comparison/) (14 Oct 2026) for Setgraph/Traq cross-check; Setgraph / Traq App Store listings.

**Pattern:** logbook-class apps price lifetime near **3× annual**. Adaptive / content-heavy apps (Gymverse, Setgraph) sit nearer **$200**. Nobody in the audit sold a coach-seat bundle as lifetime.

---

## 2. Liftsmith today

### Prices (decision record + code)

From [money.md](../decisions/money.md), `src/lib/trial.ts`, `src/lib/coachPlans.ts`, `src/server/weekly/list.ts`:

| Plan | Monthly | Annual |
|---|---:|---:|
| **Pro** | $6.99 | **$39.99** (“about $3.33 a month”) |
| **Coach** (≤25 clients) | $19.99 | $199.99 |
| **Coach Plus** (no fixed client cap) | $39.99 | $399.99 |

- **Explicit decision:** “No lifetime plan.” Lifetime *codes* are free comps only (`kind = lifetime` → `pro_grants`), not for sale.
- **Trial:** 14-day Pro (flag `trialDays` can be 7).
- **Family Sharing:** annual Pro only (store consoles), not monthly.
- **Channels:** Play + App Store via RevenueCat (`pro` entitlement); web via Stripe (`pro_monthly` / `pro_annual`, Managed Payments / MoR). Coach products live on Android + web; iOS coach SKUs still deferred in open items.
- **One Pro, any platform:** `accessFor` already treats a lifetime grant, Stripe sub, store sub, earned Pro, school/team the same for personal Pro ([money.md](../decisions/money.md)).

### What Pro costs to support (ongoing)

**Fixed / shared (estimates — Liftsmith has no public burn figure):**

| Cost | Basis | Estimate |
|---|---|---|
| Solo development | Audit cost-scenario band $90k–$180k loaded / person / year ([workbook Cost scenarios](competitor-audit-2026-12-04.xlsx)); Liftsmith is one founder | **$7.5k–$15k / month** opportunity cost if valued that way |
| Core infra (Vercel, DB/Turso, Blob, Resend, push, domains) | Gravl disclosed ~$1k / month servers+AI+tools at 70k+ subscribers ([Starter Story](https://www.starterstory.com/julian)); Liftsmith is far smaller | **$100–$800 / month** early; rises with sync and media |
| Store / Stripe fees | App Store & Play: 15% under Small Business Program (assumed while proceeds ≤ ~$1M); else 30% year-1 sub / 15% after. Stripe Managed Payments higher than plain Stripe (tax MoR) | **15–30%** of list on stores; **~3–8%** all-in on web (estimate) |
| Admin AI | `aiDailyCap` default **$2 / Pacific day** — staff helpers only, not a per-lifter Pro cost ([admin-ai.md](../decisions/admin-ai.md), `src/server/ai.ts`) | Negligible per payer |
| Cloud connections (Strava, Oura, …) | OAuth + occasional fetch; Pro-gated | Low variable |
| Watch / native maintenance | Wear OS, Apple Watch, Garmin, Live Activities — share of founder time | Dominant long-run cost is **time**, not COGS |

**Variable per active Pro account (estimate):**

| Driver | Repo fact | Rough annual COGS |
|---|---|---|
| Sync + storage | Quota **200k events**, **50 MB** bodies, **200** records per account (`QUOTA` in `src/server/sync.ts`); heavy user ~10k events/year in AGENTS.md | **$0.20–$2** at early scale |
| Email / push | Lifecycle + reminders on by default for adults | **$0.10–$1** |
| Form-video Blob | Private Blob, newest 12 kept, coach feature | Spike if coaches use video; not typical personal Pro |
| Labs / on-device AI | Mostly on-device (MediaPipe self-hosted) | Near $0 server |

**Working assumption used below:** **$1–$5 / year** variable infra per personal Pro user at current scale; **$5–$15 / year** if the account is a heavy sync + coaching client with form video. Label: **estimate**, not measured.

Liftsmith Pro is closer to Gravl/Fitbod (adaptive + watches + sync) than to Hevy/Strong (log + caps). Lifetime buyers keep that cost forever with no renewal.

---

## 3. Cost-aware break-even

### Rule of thumb from rivals

Lifetime ÷ annual:

| App | Multiple |
|---|---:|
| Hevy | 3.1× |
| Strong (at $99.99) | 3.3× |
| Traq | 3.0× |
| Setgraph | 3.3× |
| Gymverse (if $119.99 yr) | 1.7× |

**Healthy band for Liftsmith personal Pro:** **2.5×–3.5×** annual → **$99.99–$139.99**. Below 2.5× is a cash grab that underfunds watches/sync; above ~4× ($160+) fights Gymverse’s headline without their content library.

### Years of subscription a lifetime price “buys”

Gross (no fees), against $39.99/yr:

| Lifetime list | Years of annual | Years of monthly ($6.99×12 = $83.88) |
|---:|---:|---:|
| $99.99 | 2.5 | 1.2 |
| **$119.99** | **3.0** | 1.4 |
| **$129.99** | **3.25** | 1.5 |
| $149.99 | 3.75 | 1.8 |
| $199.99 | 5.0 | 2.4 |

Net under **15%** commission (Small Business / post-year-1 sub rate), vs net annual $33.99:

| Lifetime list | Net once | Break-even vs retained annual |
|---:|---:|---:|
| $99.99 | $84.99 | **2.5 years** |
| $119.99 | $101.99 | **3.0 years** |
| **$129.99** | **$110.49** | **3.25 years** |
| $149.99 | $127.49 | **3.75 years** |

If the store cut is **30%** (no SBP): $129.99 → $90.99 net → **~3.3 years** against a $27.99 year-1 annual net (then annual improves to 15% after year one — lifetime never gets that step-down).

Web Stripe (illustrative **5%** all-in): $129.99 → ~$123.50 net → **~3.1 years** of $39.99×0.95.

### When lifetime is a loss vs a healthy tradeoff

Use RevenueCat’s Health & Fitness median **$35.64 realized revenue per payer in year 1** ([State of Subscription Apps 2026](https://www.revenuecat.com/state-of-subscription-apps-2026/), cited in the audit) — close to Liftsmith’s $39.99 list.

| Buyer type | Lifetime at $129.99 | Verdict |
|---|---|---|
| Would have cancelled in year 1–2 | Pays more than they would have | **Win** (cash + lock-in + fewer paywall 1★) |
| Median category payer (~1 year of value) | Far above median realized | **Win** |
| Loyal 4–7 year annual renewer | Foregone $160–$280 list | **Loss on that individual**; acceptable if they are a minority and lifetime share of new payers is capped |
| Coach who needed 25 clients | If lifetime included Coach | **Structural loss** — never do this |

**Cash / lock-in tradeoff:** lifetime front-loads cash (useful while organic-only and pre-scale ads) and removes the top complaint theme rivals suffer. The risk is **cannibalizing multi-year renewals** and **underpricing COGS** if Pro’s cloud surface grows (AI assistant API, heavier Blob, paid models). Mitigations: personal Pro only; price ≥3× annual; optional intro floor only on web; reserve the right in Terms that “lifetime” means **for as long as Liftsmith operates the Pro service**, with export always free (avoids StrongLifts-style backlash).

### Liftsmith burn sketch (estimate)

If founder time is valued at the audit’s **low** loaded rate ($90k/yr ≈ $7.5k/mo) and infra is $300/mo:

- Need roughly **$7.8k / month** net to “cover” that framing.
- At $110 net per lifetime sale → **~71 lifetime sales / month**, or a mix with annual (~$34 net) → **~230 annual renewals / month**.

This is **not** a forecast of demand; it only shows lifetime must sit high enough that a modest volume still matters.

Full table and fee toggles: [lifetime-pricing-2026-12-04.xlsx](lifetime-pricing-2026-12-04.xlsx).

---

## 4. Recommendation detail

### Price

1. **List: $129.99** lifetime personal Pro.  
2. **Floor: $99.99** for launch week / web-only / creator-adjacent promo — never the standing store list.  
3. Optional later: **$149.99** if Pro gains expensive server AI for every member.

### Channels

| Channel | Pros | Cons |
|---|---|---|
| **Web (Stripe)** | Higher net; easier account binding; can run intro without store review; already has Pro checkout | Must still offer IAP on iOS for digital unlocks used in-app (Apple multiplatform / IAP rules); Play users may prefer Play Billing |
| **App Store / Play** | Expected by phone buyers; Restore Purchases; parity with Hevy/Strong/Gymverse | 15–30% cut; refunds via store; non-consumable must be restoreable; Family Sharing policy choice |

**Suggested path:** implement as **account grant** (paid Stripe Checkout or store IAP → same `pro_grants`-style row, or a `source = 'purchase'` grant). Sell on **all three** once ready; lead marketing with web price and “cancel your yearly after you buy lifetime” copy (Hevy’s FAQ pattern).

### Scope: personal Pro only

**Assumption (default):** lifetime = personal Pro entitlement only.

- Coach / Coach Plus stay subscription — they price for a **business** seat and client storage/chat/video load (`COACH_PLANS` at $199.99 / $399.99 a year).
- Pro’s included **3 coaching clients** can remain (same as yearly Pro); upgrading past that still requires Coach.
- School / earned Pro paths unchanged.

### Cannibalization

- Show lifetime **below** annual on the paywall as a third choice, never as the default selected plan (money.md: neither plan pre-selected).  
- Soft gate: offer lifetime after trial success or after N workouts (reduces tire-kickers who never train).  
- Track share of new payers on lifetime; if >~25–30% of paid conversions and annual retention is healthy, raise list toward $149.99.

### Paywall complaints vs margin

Audit low-star samples: paywall/value is the top theme for StrongLifts, Fitbod, Gymverse, Boostcamp, etc.; Hevy’s negative sample is tiny with a cheap yearly **and** lifetime. Liftsmith’s free tier is already generous (logger, programs, one adaptive week). Lifetime mainly helps:

1. People who refuse subscriptions on principle.  
2. Comparison shoppers who see Hevy/Strong Forever.  
3. Review narrative (“I own it”).

It does **not** replace keeping free history/export after trial ends (StrongLifts lesson).

### Legal / product wording

- Say **“Liftsmith Pro for life of the service”** or equivalent — not “forever no matter what.”  
- Promise **export** and free logger forever.  
- Refunds: store policy on IAP; Stripe policy on web; no “unused time” refund framing like subscriptions.  
- Do not invent or publish real unlock codes in this public repo (`LIFETIME_MIN`, AGENTS.md).

---

## 5. Options card (if Melvin wants A/B)

| Option | List | Multiple | Best if… |
|---|---:|---:|---|
| A — Match Strong Forever | $99.99 | 2.5× | Maximize conversion; accept thinner margin |
| **B — Recommended** | **$129.99** | **3.25×** | Balance cash, COGS, and “premium adaptive” positioning |
| C — Gymverse-adjacent | $149.99–$199.99 | 3.75–5× | Heavy AI/server roadmap; fewer but richer buyers |

---

## Sources (short)

- [docs/research/competitor-audit-2026-12-04.md](competitor-audit-2026-12-04.md) + `.xlsx` (4 Dec 2026)  
- [docs/decisions/money.md](../decisions/money.md), [marketing-and-growth.md](../decisions/marketing-and-growth.md)  
- `src/lib/coachPlans.ts`, `src/server/sync.ts` `QUOTA`, `src/server/creators.ts` lifetime grants  
- Hevy App Store + [hevy.com/pricing](https://hevy.com/pricing); Strong App Store; Gymverse lifetime blog / PR (18 Jun 2026); Setgraph & Traq App Store; RevenueCat State of Subscription Apps 2026; Apple IAP / Small Business / subscription commission docs; Gravl founder cost interview via audit  

Estimates in §2–3 are labeled. Re-check store IAP lists before shipping a SKU; prices move.
