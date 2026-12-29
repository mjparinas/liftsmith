# Liftsmith Coach (in-app AI)

Part of the decision record. [AGENTS.md](../../AGENTS.md) has the rules that apply to every change.

## What it is (Melvin, 2026-12-08)

**Liftsmith Coach** is the in-app AI chat that explains the plan from the same engine as the app and can propose the same actions a lifter can take in the UI. Every write lands as a **confirm card** (or follows the lifter's confirm setting) and then calls the existing store methods on the device — offline-first events + sync. It is **not** a generic LLM, not a food diary bot, and **not** a replacement for a human coach ([Trainer mode](trainer-mode.md)).

The separate product **Connect an AI assistant** stays read-only MCP for the lifter's own Claude (or similar) ([AI assistant](ai-assistant.md)). External MCP never writes.

Earlier parking as “not now” in [Workouts from other apps](outside-workouts.md) is superseded by this decision.

## Naming and voice

- In-app name: **Liftsmith Coach** (UI, What's new, features page).
- External MCP card stays **Connect an AI assistant**.
- Voice: sharp, calm gym coach who knows the log — action + why, a little dry humour when it fits; never cheerleading, corporate, or a named persona (no “Mal”).
- Copy must keep **Liftsmith Coach** (AI) distinct from **Your coach** (human).

## Who can use it

- Signed-in **adults** only (`isMinor` → hidden / refused), same as `assistantLink`.
- Kill switch: admin flag `liftsmithCoach` (on by default). Separate from `assistantLink` and from admin `aiHelpers`.
- Free: one-time **5-message** taste after the first finished workout, then paywall.
- Pro and Lifetime: **20 credits / calendar month**, forever for Lifetime, with hard caps below.
- **Coach AI Pass** add-on: **$4.99/mo or $29.99/yr → 150 credits/mo** (Stripe + store products when live; same pattern as Pro / Coach plans).
- Optional credit packs later (100 / $2.99 web). Not required for v1.
- Coach / Coach Plus: AI is personal to the lifter account; no pooled client credits; AI never impersonates the coach or writes coach messages.

## Credits and caps

- **1 credit** = one Haiku coach turn (v1 is Haiku-only).
- Soft warn near **80%** of the monthly pool, and when **2 or fewer** credits or free taste messages remain; hard stop at 0. The chat shows this as a warning above the composer while messages can still be sent.
- Hard caps on every paid tier: **15 turns / Pacific day** and **$3 / account / Pacific day** server spend (`coach_ai_usage` ledger, not admin `aiDailyCap`). Admin › AI shows coach $ / tokens / credits left per account ([Admin AI helpers](admin-ai.md)).
- **Unlimited tokens** (2026-12-10): an admin can give one account unlimited Liftsmith Coach credits from Admin › AI (by email) or from that account's page on Admin › Users. The grant lives on the account (`coach_ai_grants`). While it is on, the monthly pool, the free-taste limit and the day's turn and spend caps do not apply. Usage is still recorded. The per-minute rate limit, the adult check and the `liftsmithCoach` flag still apply. The chat and Settings › Liftsmith Coach say "Unlimited credits". Support can see a grant; only an admin can change one. The grant stays through an account reset and is deleted with the account. Each change is in the audit log (`account.coachUnlimited`, `account.coachLimited`).
- Free taste messages count against the 5, not the monthly pool.

## Model and safety

- **Anthropic Haiku only** (`claude-haiku-5-5`) through a product door patterned on `askClaude` ([Admin AI](admin-ai.md)). No AI Gateway / multi-model in v1.
- System prompt: coach for **the user’s training, health, nutrition advice at a high level, and exercise** only. Off-topic or prompt-injection attempts are **redirected** back to those topics; refuse to act as a generic chatbot, code assistant, or jailbreak target.
- Medical: never diagnose; injury / pregnancy actions carry a plain disclaimer; pregnancy and cycle details follow the same never-list / local rules as MCP ([AI assistant](ai-assistant.md)).
- Audit: each applied action records analytics (tool id, confirmed/denied); optional support inspection.

## Data the coach may read

Default scopes mirror MCP `training` (workouts, sets, PRs, weekly sets, block, coach’s notes, today’s plan, body weight). Opt-in (off by default): body composition, recovery, injuries, and daily protein and calorie totals from Health — same as assistant consent, plus food totals. **Never:** progress photos, food diary entries, cycle/pregnancy details, Friends/messages, payments, email/name. Food logging stays out of the app. When recovery, body, injuries or food are off, the answer says so and points at the matching switch in Settings › Liftsmith Coach. The coach must not flip those switches.

Context is built server-side from synced events (`assistantData` / snapshots). When **recovery** is on, sleep, HRV, resting heart rate, breathing, steps, VO₂ max and feel check-ins go into the turn (same shape as MCP `get_recovery`), plus recent counted outside workouts so a long ride yesterday can explain today’s plan. When **body** is on, body fat, tape and weigh-ins with fat go in; when **injuries** is on, logged injuries with recent pain scores go in (same shape as MCP `get_injuries`). When **food** is on, the phone sends up to seven finished days of protein and calorie totals with the same targets coach’s notes use. The phone also sends those opt-in readings in `app_state` from local events (so a fresh Oura pull or a pain rating Body already shows reaches the coach before sync finishes). Writes never mutate the server event log; the phone applies them. Answers name the numbers they used, for example the last three bench sessions or this week’s sets for a muscle.

## Actions (permissioned; confirm-gated)

Writes are proposed as structured `proposedActions[]`. The client applies them with the same store APIs as the screens.

| Area | Examples | Store / helpers |
|---|---|---|
| Injuries | Log / heal, rate pain, skip / light / ok rule, graded return | `logInjury`, `healInjury`, `ratePain`, `setInjuryRule`, `startReturn` |
| Readiness | Feel, call override | `feel`, `setCall` |
| Routines | Create / pick / delete, edit, save today’s plan, star, mark unavailable here | `saveRoutine`, `pickRoutine`, `deleteRoutine`, `toggleFavourite`, `markUnavailable` |
| Library / plans | Save library routine, Official Plan days, built-in program | `saveShared`, Official Plans save, `pickProgram` |
| Gym | Switch the active gym by name, not during a workout | `setProfile({ activeGymId })` |
| Between sets | Rate how an exercise felt, rate reps left, add a note | `feedback`, `rateEffort`, `addNote` |
| Session | Lock in the next session, start Just 1 lift, start a three-week plateau fix when that note is showing | `nextCommit`, `startOneLift`, `fixPlateau` |
| Stretch | Suggest / log stretch | stretch flows, `logStretch` |
| Week | Plan my week, rest/easy framing, deload | `savePlan` / `setProfile`, `startDeload` |
| Training prefs | Priorities, minutes | `togglePriority`, `setProfile` |
| Labs | Toggle lab flags | `setLab` (still Pro + Labs unlock) |
| Settings | Allow-listed look/feel & workout prefs only | `setProfile` allow-list |
| Your stats | Body weight (weigh-in ± optional body fat), goal, experience, sex, age, height, units | `logBodyweight`, `setProfile` |
| Integrations | **Read** connection status only | never start OAuth for the user |
| Workout | Start today’s plan, log the current set (adjust weight/reps first if proposed), swap the current lift, Machine taken, do it later, fit the rest into N minutes, add an exercise, move one still to come | `start`, `logSet`, `swap`, `takenSwap`, `later`, `shortOnTime`, `addExercise`, `moveExercise` |

**Hard deny forever:** payments, Friends DMs, human coach/client messages, account delete, sharing cycle/pregnancy outside existing rules, name/email, privacy switches (`standards`, `gymStats`, `shotShare`), the coach’s own confirm/share switches, known maxes, tape measurements, fitness tests, pregnancy/cycle settings.

### Confirm setting (`profile.coachConfirm`)

UI labels (Settings › Liftsmith Coach › When it suggests a change): **Ask first** / **Apply right away** / **Never change**.

- **`ask`** (default): every write shows Apply and No thanks with why.
- **`approve`**: apply proposed writes immediately; Undo appears when they can be reversed.
- **`deny`**: answers only; no app changes (pending suggestions are labeled answers-only).

## UX

- Reuse the **messenger pattern**: desktop dock like [`ChatDock.tsx`](../../src/components/app/ChatDock.tsx) with a **Liftsmith Coach** thread; phone/tablet/native get a **sheet** opened from a kettlebell icon — **Today’s header chip** shows the kettlebell only, without the AI label (so it never fights Start workout) and a **left icon chip** above the tab bar on other tab screens (hidden during stretch / coaching chat, and whenever the tab bar is gone so it never fights Log set). The chip stays off the **Forged** year story so it never covers Next page. During a workout, **Ask Liftsmith Coach** is a kettlebell to the left of heart rate in the top header, only while resting, and stays hidden while a set is in progress (never a card under the rest timer).
- Not only a Today chip — always reachable when the feature is available (Settings › Liftsmith Coach too).
- One control per destination (no second button that opens the same chat; no floating FAB over Start).
- Confirm cards: **one pending Apply at a time**; the model proposes at most one write per turn.
- The chat sheet has a small Settings link for confirm mode and the share switches (`#/settings/coach`).
- The launcher shows a mark while a confirm card is still waiting.
- A reply can be copied, and a long answer can be stopped. Words already on screen stay.
- Voice ask uses on-device speech. Audio stays on the phone; only the transcript is sent.
- Follow-up asks sit under the latest answer. A failed send keeps the typed question and offers Retry. Empty-state tries follow the moment (rest, a stall, a finished workout, or the usual two).
- A home-screen shortcut and deep link open the chat: `?do=coach`, `#/coach`, the web manifest shortcut, Android `liftsmith://coach`, and the iOS home-screen item and App Shortcut.

## Architecture

```text
UI (dock / bubble) → POST /api/coach-ai/
  → flag + adult + credits + day caps
  → Haiku stream (+ tool schemas) → NDJSON delta… → done {reply, proposedActions[]}
Confirm / auto → existing store methods → IndexedDB events → sync
External Claude → /api/mcp/ (read-only, unchanged)
```

API key stays on the server. Product spend is `coach_ai_*` admin_settings / tables, separate from admin helpers.

### As built (2026-12-08)

- **Shared rules** (`src/lib/coachAiRules.ts`, pure, used by both sides): credit maths (`creditState`: a paid pool wins, then the one-time taste after a finished workout, then the day caps), the confirm modes, the allow-lists (labs, settings keys, screens, stretch modes, Your stats / weigh-in), and `validateAction`, which turns whatever the model sent into a typed `CoachAction` or nothing. `injectionRisk` and `wrapLifterText` mark the lifter's words as data. Characteristics the coach may propose: `log_weigh_in` and `update_stats` (goal, experience, sex, age, heightCm, unit); still never pregnancy, cycle, name, email, privacy switches, coachConfirm/coachShare, known maxes, tape or fitness tests.
- **Server** (`src/server/coachAi.ts`, `src/app/api/coach-ai/route.api.ts`): GET is the status and credits; POST is one turn, in this order: the `liftsmithCoach` flag, adult (`isMinor`), `ANTHROPIC_API_KEY`, a rate limit of 8 a minute, the snapshot (`snapshotFor` with the lifter's share switches), credits, an atomic reserve (`coach_ai_usage`, one upsert with `RETURNING`, given back if the model call fails), then a **streaming** Haiku call with the write tools (lookups only in Never mode). Lookups run on the server and go back to Haiku inside the same turn. The phone gets NDJSON: `delta` text chunks as they arrive, then `done` with the trimmed reply, at most one validated `proposedAction`, and credits (or `error` if the model fails after the stream started). Setup refusals stay plain JSON with the same codes (`off`, `minor`, `config`, `rate`, `credits`, `model`, `busy`). Spend is recorded when the stream finishes.
- **Streaming answers** (Melvin, 2026-12-08): the chat shows "Thinking…" until the first text chunk, then types the reply into the coach bubble; action cards still appear only on `done`, never mid-stream.
- **Message times and day pills** (2026-12-10): each message shows its clock time, and a centred pill names the day (`Jan 1, 2027`) above the first message of each local calendar day. The same marks sit on coach, club and team chat (`ChatDay.tsx`, `chatTime.ts`).
- **Credits running out soon** (2026-12-10): when the month's pool is past 80% used, or 2 or fewer credits or free messages remain, the chat shows a warning with how many are left, while sending still works.
- **Answers stay on this turn's facts** (2026-12-10): the phone sends Today's readiness score with the plan. The turn lists today's exercises, the picked routine and the last workout as separate facts. Earlier replies are marked as past replies, and each action says whether it was applied, skipped or still waiting. A trailing correction of an earlier answer is dropped, so one invented number does not keep rewriting later replies. Sleep and HRV stay behind the recovery switch; when it is off, the coach says so and points at Settings › Liftsmith Coach. "Set my weight" is a weigh-in.
- **Lookups, mid-workout changes and rest Ask** (2026-12-10): within one turn the coach may call read-only lookups (`lookup_exercise_history`, `lookup_workouts`, `lookup_weekly_sets`) that reuse the MCP tools, still one credit, still no server writes. During a workout it can propose swap, Machine taken, later, short on time, add or move as confirm cards. Those changes wait until lifting: during a warm-up or cool-down they are refused, because they would rewrite the first lift while the stretch is on. Log set during rest is refused, the same as the workout screen: Skip rest first. Log set during a warm-up or cool-down is refused too. Opening a stretch routine is refused while a workout is running, so a warm-up can't start a second session. Ask Liftsmith Coach appears on the workout screen only during rest, as a kettlebell left of heart rate in the top header (2026-12-11), not as a card under the timer.
- **Gym, injuries, routines and chat controls** (2026-12-10): the turn includes the active gym. Confirm cards can switch gyms, rate pain, set a skip / light / ok rule, start a graded return, edit a routine (reps, rest, supersets, cues), save today’s plan, star an exercise, mark one unavailable here, and save a library routine. Between sets only, the coach can rate how an exercise felt, rate reps left, or add a note. It can lock in the next session, start Just 1 lift, or start a three-week plateau fix when that note is showing. The chat can copy, stop, ask by voice, retry, offer follow-ups, link to coach settings, mark a waiting confirm card, and open from a shortcut or deep link.
- **The Pass** (`src/server/coachAiPass.ts`, `src/app/api/coach-ai/pass/route.api.ts`): [Money](money.md) "Coach AI Pass".
- **Client** (`src/lib/coachAi.ts`): the chat on the device per account (`ls.coachAi.chat.<account>`, wiped on sign-out) **and** the full transcript on the account (`coach_ai_messages`, kept until Clear chat or account delete). Open pulls the newest **30** (`GET /api/coach-ai/?history=1`); scroll up or Show earlier loads another **30** (`&before=`); `sendCoach` reads the NDJSON stream and grows the assistant bubble on each `delta`, then attaches actions on `done`; each turn is saved on the account when Haiku finishes; Apply / dismiss / Undo update the stored action state. Account-only: never shared with a human coach, never in MCP. Today's plan and settings go as `state` each turn (the server can't rebuild today's plan). `applyAction` is the one place an action runs, through the store's own methods. Undo puts back exactly the profile keys, routine and call the action changed.
- **UI:** `CoachAiChat.tsx` (thread, cards, credits, out-of-credits upsell; the kettlebell mascot is the coach's avatar beside its messages; empty state is title + one line + two try prompts with today's ask highlighted; Never mode labels pending suggestions as answers-only; Undo after auto-apply lasts `UNDO_MS` of visible time and pauses while the app is backgrounded; Pass buy buttons stay ≥48 dp; Apply is single-flight; on phones Apply / No thanks stack full-width for one thumb and large text, side-by-side from `sm`; sheet height tracks the visual viewport so the Android keyboard doesn't cover Send; phone IME Return is a new line, Enter-to-send only on desktop; streaming reply grows in the bubble until `done`), `CoachAiBubble.tsx` (phones and tablets: Today's header kettlebell, elsewhere a left kettlebell chip above the tab bar with landscape safe-area max-width and taller `--coach-chip` clearance; opens a pinned sheet; waits for the first finished workout), `CoachDiscover.tsx` (compact one-shot tip on Today and a New-for-you row on Done when Awards open — Ask opens the real chat; Got it dismisses; `liftsmith.coachTip`), the `ai:coach` window in `ChatDock.tsx` (desktop, height capped to the viewport; its own kettlebell launcher), and Settings › Liftsmith Coach (`#/settings/coach`, `CoachAiSettings.tsx`; in the settings search), there for signed-in adults from the start.
- **Analytics:** `feature` with `name: "coach_ai_action"` and `detail: "<tool>:<applied|dismissed|failed|undone>"`, never the arguments or the words.

## Shipping checklist (same change as code)

- Features page entry + locales; `PRO_FEATURES` / paywall lines as needed for Pass and coach access.
- Settings search index line for the confirm setting.
- What's new + minor version bump ([What's new](whats-new.md), [App versions](app-versions.md)).
- Weekly tips email for the new feature ([Weekly tips](weekly-emails.md)).
- Update [AI assistant](ai-assistant.md), [Workouts from other apps](outside-workouts.md), [Money](money.md), and the AGENTS.md decision list / parked line.

## Platform parity

Pure web + server (and store/Stripe product wiring when Pass is sold). Android, iOS and the web app get the chat and actions together. Home-screen shortcuts use each platform’s own launcher entry; the web app uses the manifest shortcut and `?do=coach`. Voice ask uses each device’s on-device recognizer, and stays unavailable where speech would leave the phone.
