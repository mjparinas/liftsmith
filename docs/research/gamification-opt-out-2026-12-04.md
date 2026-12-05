# Gamification opt-out (exploration)

Research only — 2026-12-04. Does **not** ship settings or remove features. Decision-ready recommendation for Melvin.

**Steer:** Melvin likes the gamification and the competitive side; we likely need a clean way to opt out. Goal: quiet for people who want quiet, competition still easy for people who want it. Freeze preferred to delete.

**Sources:** [engagement-and-juice.md](../decisions/engagement-and-juice.md), [seasons.md](../decisions/seasons.md), [lift-mastery.md](../decisions/lift-mastery.md), [unlocks.md](../decisions/unlocks.md), [friends.md](../decisions/friends.md), [delightful-extras.md](../decisions/delightful-extras.md), [settings-screen.md](../decisions/settings-screen.md), [competitor-audit-2026-12-04.md](competitor-audit-2026-12-04.md); code in `game.ts`, `seasons.ts`, `unlocks.ts`, `mastery.ts`, Settings Look and feel.

---

## 1. Inventory of the stack

Every game number is **derived from events** (`game()`, never stored). Free unless noted. Unlock gates are finished workouts (`UNLOCKS` in `unlocks.ts`).

| Layer | Where it shows | Accrues when hidden? | Existing toggle / gate | Free / Pro / unlock | Maintenance cost |
| --- | --- | --- | --- | --- | --- |
| **XP + level + level titles** | Awards (level card); Done (XP gained, level-up); Today This week XP line once unlocked | Always (derived) | None to hide. Lean keeps counting. Unlock `awards` @ 1 workout | Free | **Low** — curve and titles are fixed; copy/tests only |
| **Badges / achievements** | Awards; Done unlock moments; Progress closest three (removed from Progress in UX audit — live on Today "Almost there" + Awards); share cards | Always | None to hide chrome. Lean cuts confetti/sound only. Unlock `awards` @ 1 | Free; Pro-member badge needs Pro months | **Medium** — new badges are occasional product work; art is icon/emoji, not season kits |
| **Weekly quests** | Today This week; Awards; Done when finished; streak/quest reminder copy | Always | Unlock `quests` @ 2. Reminder kinds can mute streak noise | Free | **Low** — rotation is coded; no art pipeline |
| **League** (Bronze→Diamond, own XP bar, **no fake rivals**) | Today This week; Awards | Always | Unlock `quests` @ 2 | Free | **Low** — fixed tiers |
| **Streak** (goal weeks + freezes + earn-the-week-back) | Today flame; Awards; Done; widget; coach notes; streak pushes/emails | Always (also drives season catch-up / league freeze rules) | Reminder kinds `streak` / `milestone`. No UI hide | Free | **Low–medium** — rules already dense; further rules add cognitive load |
| **Training seasons** | Today row; Awards Seasons card; `#/season`; Done season card; Locker season items; season push/email; Play store events | **Yes while off** (`delight.seasons === false` hides UI; points still count; owned rewards stay) | **Settings › Look and feel › Training seasons**; unlock `seasons` @ 5; reminder kind `season` | Free track; **Pro bonus row** | **High** — kits, themes, dual-platform app icons, Play events ×10 langs, challenges, tokens, tests through Obsidian (Jan 2028). New season after that = new kit in a release |
| **Crates + Locker (crate kinds)** | Done crate + level-reward crates; Awards Locker | Always (crates from finished workouts) | Unlock `seasons` @ 5 for crates/Locker entry. No hide toggle | Free | **Low–medium** — pool is fixed kinds; new cosmetics need Locker wiring |
| **Lift mastery + stars** | Exercise page; workout name row (`LiftStars`); Awards MasteryList; Done star-ups | Always | No opt-out. Locker prizes wait for seasons unlock | Free | **Low** — thresholds fixed; new unlock items are catalog work |
| **Profile titles / figure colours / share frames** | Friends profile + public page; 3D figures; share cards; Locker groups | Always once earned | Equipping is choice; earning is not pausable | Free | **Low** |
| **Monthly challenge** | Awards; Friends Board "Friends on this month"; global finish count | Always | Unlock `more` @ 8 | Free | **Low** — rotates by month in code |
| **Holiday / seasonal challenges** | Today in window | Always in window | None | Free (no XP here) | **Low** calendar entries |
| **Social competition** (Friends board, friend challenges, monthly friends rank, friend coach notes, Discover, Training now) | Friends tab; Today coach notes (friend nudges); pushes | Only if joined Friends / accepted challenge / posted | Leave Friends; Mute person; decline challenge; push prefs; Discover is opt-browse; `social` admin kill switch; unlock `friends` @ 3 | Free | **High for product+moderation** if expanded (Hevy-scale social). Current surface is bounded |

**Always-on training chrome (not really "game"):** weekly goal, readiness call + reasons, coach's notes (training ones), recovery map (Pro), PR banner / Share this PR (Lean quietens juice, not the PR itself).

---

## 2. What already opts out — and gaps

### Existing quiet levers

| Lever | What it does | What it does **not** do |
| --- | --- | --- |
| **Lean mode** (`profile.lean`, Settings › Look and feel › Accessibility) | Confetti, celebration sounds, count-ups, pop motion, gold flash, dance egg; `.calm` | Still shows XP, quests, league, crates, seasons, badges, mastery; still accrues |
| **Training seasons** (`profile.delight.seasons`) | Hides Today row, Awards card, unowned season Locker items; stops season reminder payload | Points still accrue; owned cosmetics usable; other game layers untouched |
| **Unlock schedule** | Delays Awards / quests / Friends / seasons / monthly | Progress still accrues from workout 1; "Show everything" only accelerates |
| **Show everything** (`reveal.all`) | Opens locked game chrome early | Opposite of opt-out |
| **Reminder kinds** | Off for streak, season, friends email, etc. | In-app cards stay |
| **Friends leave / mute / decline / privacy** | Escapes social competition and Discover noise | Solo game stack remains |
| **Sounds / Vibration** | Rest and UI feedback | Celebration still gated mainly by Lean |
| **`social` flag** | Hides Friends tab entirely (admin) | Not a per-lifter control |

### Intrusion gaps (game still shows with Lean + seasons off)

1. **Today This week** — quests, league, XP, "Almost there" badge row, streak flame (when streak > 0).
2. **Done** — XP count-up, level-up, new badges, finished quests, crates, mastery star-ups, "New for you" unlock cards (seasons card already respects seasons toggle).
3. **Awards tab** — always in the five-tab bar once unlocked; full game home.
4. **Workout chrome** — lift stars beside the name; PR banner + Share this PR on rest.
5. **Coach's notes** — friend challenge slipping / board nudges (if in Friends); streak-at-risk notes.
6. **Share defaults** — invite on share cards; screenshot share sheet after unlock (growth, not XP, but feels "pushy" to private loggers).
7. **Widget / watch Today** — streak and goal copy can still talk game language.
8. **No master "game off"** — lifter must discover Lean + seasons + reminder toggles + leave Friends separately. Three partial quiet modes, none complete.

---

## 3. Competitor caution (design constraint)

From [competitor-audit-2026-12-04.md](competitor-audit-2026-12-04.md):

- **Hevy** is strong on friends graph + low price; weakness called out: discovery feed friction for private loggers. In a 500-review sample, low-star mentions are few, but **privacy / unwanted social feed** ties with wearable issues in the coded themes (13/500 low-star).
- Rivals' pain in the sample is mostly **paywall and reliability**, not "too many XP layers" — so stacked gamification is not yet a store-review fire for them. The solo-dev risk is **maintenance and product focus**, not proven review poison.
- Constraint for Liftsmith: **competitive yes, pushy no.** Prefer opt-in surfaces (join Friends, accept a challenge, open Awards) over ambient Discover-like pressure. Liftsmith's league already avoids fake rivals; keep that line. Hevy's caution maps more to **Friends Discover / live / check-in** than to solo XP — but both can feel like "the app wants something from me."

Rivals rarely document a full "game mode off." Common patterns elsewhere (fitness + habit apps): mute notifications, hide social feed, reduce animations. Few pause backend points when UI is hidden — which matches our seasons toggle today.

---

## 4. Opt-out models

### A. One master **"Keep it simple"** (recommended shape)

One switch in Settings › Look and feel (near Lean and Training seasons). Off by default.

When on, **hide game chrome** on Today, Done, Awards entry points, workout stars, season/crate/quest/league/XP surfaces; stop game-flavoured coach notes and season reminder input; keep Awards reachable from Settings Help or a quiet link only if needed (see open questions).

**Earning:** keep accruing (same as seasons today) so turning the switch back on does not punish the quiet period.

**Stays always on:** weekly goal, streak as **training habit** (flame can stay or become a plain "This week N/M" — prefer keep streak, drop quest/league chrome), readiness + reasons, PRs as training facts (Lean still owns celebration juice), Friends as its own join/leave world.

### B. Per-layer switches

Seasons (exists) + Quests + League + Crates + Mastery + XP…  
**Reject as primary.** Violates "one control, one destination," bloats Settings search, and creates three overlapping quiet modes with Lean.

Optional later: under Keep it simple, an advanced "Also hide streak" — only if Melvin wants it; default leave streak.

### C. Pause earning while hidden

Turning off stops XP/season/crate derivation or freezes league.  
**Reject for v1.** Breaks "derived from events," confuses sync across devices, and makes re-enable feel like loss. Hide ≠ erase.

### D. Hide Awards tab entirely when quiet

Tempting for "simple," but Awards is a peer tab and unlock destination. Prefer **tab stays, content calm** or demote Awards only after evidence. Don't rewrite Awards in this project.

### Interaction with Lean and seasons (avoid three quiet modes)

| Mode | Job |
| --- | --- |
| **Lean** | Motion and celebration juice only |
| **Keep it simple** | Game chrome and game nudges |
| **Training seasons** | Fold under Keep it simple: master off ⇒ seasons UI off; keep the seasons switch as the fine control when master is on (or grey it with hint "Off while Keep it simple is on") |

Do **not** invent a third named "Quiet mode" beside Lean. Name the master for **content**, Lean for **motion**.

### Defaults

| Audience | Default |
| --- | --- |
| New lifters | Game **on**, unlock schedule still paces reveal (already the soft opt-in) |
| Experienced / "Show everything" | Game on |
| Under-18 | Same game defaults; social stays restricted (no public profile pressure). No need to force Keep it simple on |
| Existing accounts | Master stays off until they flip it — no surprise empty Awards |

### Proposal-only settings keys (do not ship in this exploration)

- Label key e.g. `settings.simple` / "Keep it simple" with hint that XP and seasons still count in the background.
- `SETTINGS_INDEX` place `"look"` beside `settings.lean` and `ssn.setting`.
- Profile flag e.g. `profile.delight.simple` or `profile.gameChrome === false` — name TBD in the decision file when built.
- Master off forces `seasons` UI path off without clearing the user's seasons preference.

---

## 5. Scope advice: invest / freeze / never delete

Melvin likes gamification **and** competition. Treat opt-out as an **escape hatch**, not a retreat from the product personality.

### Keep investing (competition + retention that stay cheap)

- **Friends board + friend challenges** — real rivals, opt-in by joining; Hevy-shaped strength without Discover pushiness. Prefer deepening *mutual* competition over stranger discovery.
- **League as self-bar** — keep "no made-up rivals."
- **Streak + earn-the-week-back + weekly goal** — habit loop tied to training, not cosmetics.
- **Badges that reward training smart** (recovery, targets) — already on-brand.
- **PR moments** — training truth; Lean handles the juice.
- **Training seasons** (Melvin, 2026-12-04: **don't freeze**) — honor Ember→Obsidian and **keep planning kits after Obsidian** (next kit by autumn 2027). Keep it simple is the escape hatch; seasons stay a first-class loop. Cost stays **high** per kit — budget it, don't pause it.

### Freeze (other systems)

| Item | Why | Cost if unfrozen |
| --- | --- | --- |
| **New Locker groups / crate kinds** | Stack is already deep (crate + mastery + season + badge + avatar) | Medium |
| **New ambient game surfaces on Today** | Today is crowded; Quiet becomes harder | Medium product+UX |
| **Stranger leaderboards / global XP ranks** | Contradicts "no fake rivals" spirit; moderation cost | High |
| **Discover-like expansion** | Hevy complaint pattern | Medium–high |

Admin can still delay/remove a **not-yet-started** season (`seasons.md`). Play events for scheduled seasons stay as committed marketing cost.

### Never delete

- XP/level/badges/quests/league/crates/Locker/mastery/titles codepaths and Awards.
- Season kits already shipped or scheduled in `DEFAULT_SEASONS`.
- Friends competition features.
- Unlock schedule (it is the on-ramp, not the off-ramp).

**Deleting** any of the above would strand cosmetics, share cards, and sync-derived history. Prefer **hiding** (Keep it simple) over deleting; freeze other stacked systems, not seasons.

---

## 6. Recommended default — **shipped 2026-12-04**

Melvin chose: **Keep it simple** (off by default), **hide and keep earning**, **Awards tab stays**. Built as `profile.delight.simple` / `gameChrome.ts` (v0.48.0).

That keeps competition available (Friends board, challenges, league for people who open Awards), makes quiet one tap, and avoids a third overlapping mode. Unlock pacing remains the gentle default for new lifters; Quiet is the escape for people who already feel piled on.

**v1 hide list (shipped):** Today quest/league/XP/season/almost-there; Done XP/crates/quests/badges/season/mastery celebrations (keep workout summary + PR share + streak); season reminders suppressed via `seasonsOn`; competitive friend coach notes quiet (board / challenge), quiet-friend note kept. **v1 keep:** streak + weekly goal, readiness, reasons, tab bar with Awards, Friends if joined.

### Melvin's calls (2026-12-04)

1. Hide UI, keep earning.
2. Awards tab stays.
3. **Don't freeze seasons** — keep the post-Obsidian kit pipeline.

---

## 7. Questions only Melvin can answer

All three answered (see above).
