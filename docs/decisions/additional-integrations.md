# Additional integrations (candidates, not started)

Status: **saved 2026-12-08, parked.** Melvin: save the plan, don't execute any of them yet. Nothing here is built or approved to start. Raise it with Melvin before starting any item. The live order of what already shipped or is in progress stays in [Integrations roadmap](integrations-roadmap.md) and [Connected apps](connected-apps.md). Gym front-desk software stays in its own parked file: [Gym software](gym-software.md).

Part of the decision record. [AGENTS.md](../../AGENTS.md) has the rules that apply to every change and the list of topics.

## Already built — turn on first (keys and partner review, not new code)

Most “new” value is unlocking cloud rows that are already coded but still **Coming soon / Investigating** until keys and partner review land ([Connected apps](connected-apps.md) "Keys Melvin creates", [Open items](open-items.md)):

- **Strava** — post finished lifts
- **Garmin Connect** — sleep, HRV, steps, Index scale weigh-ins, and cardio sessions in
- **WHOOP, Withings, Polar, Concept2**
- **Oura** — keys live; still needs app review and written consent to use the data in a paid feature
- **Garmin Connect IQ** watch listing (features table still says Coming soon)

Only **Oura** is live today. Rivals treat Strava as table stakes ([competitor gaps, 2026-12-04](../research/competitor-gaps-2026-12-04.md)).

## Strong next candidates (fit the product)

| Idea | Why it fits | Notes |
|---|---|---|
| **More AI assistants** (ChatGPT and others) | MCP + OAuth are already generic; Claude is first ([AI assistant](ai-assistant.md)) | Low new plumbing; ChatGPT connector limits already accepted |
| **Read-only public API** | Hevy has one; gap research prefers this after assistants | Same event log; Pro and rate limits carefully |
| **Gym software** (Mindbody → Wodify → Glofox) | Verified members, live class sync, check-in → workout ready | Researched and parked separately; raise before building ([Gym software](gym-software.md)) |
| **BLE scale User Data Service registration** | Moves Beurer / Renpho-class scales from "not yet" to works | Extends existing `labScale`, not a new OAuth brand ([Connected apps](connected-apps.md) "Bluetooth smart scale") |
| **Android volume-follows-intensity** | Skipped earlier for parity; one-platform extras are allowed now | Music depth without a Spotify API ([Integrations roadmap](integrations-roadmap.md) "Skipped") |

## Same pattern as existing cloud rows

Worth considering only if demand is clear and Health Connect / Apple Health plus the seven fitness services still leave a real hole:

- **COROS / Suunto** — Polar-like recovery and sleep pull
- **Peloton / Zwift / Hydrow** — Concept2-style cardio sessions in
- **Ultrahuman / Eight Sleep** — Oura / WHOOP-style recovery signals

## Deliberately skip (already decided)

- Direct **MyFitnessPal / Cronometer / MacroFactor** — food stays via Health Connect / Apple Health ([Food from Health](food-from-health.md))
- **Spotify Web API** — capped / needs a large audience; Now Playing covers it ([Now playing](now-playing.md))
- **Samsung Health Data SDK, Google Fit, aggregators, live SpO2** ([Integrations roadmap](integrations-roadmap.md))
- **Garmin Training API** and posting finished lifts to Garmin Connect ([Connected apps](connected-apps.md), [Open items](open-items.md))
- In-app **food logging**

## Suggested order (when Melvin reopens this)

1. Ship keys and partner review for **Strava → Garmin Connect → WHOOP** (biggest readiness and share wins).
2. Broaden **AI assistants**, then a **public API** if power users ask.
3. Reopen **gym software** when a claimed gym actually needs Mindbody or Wodify.
4. Add a **new cloud brand** only when Health and the seven services still leave a clear hole.

Nothing in this file authorises building, applying for a partner programme, or changing Settings › Connected apps until Melvin says to start a specific item.
