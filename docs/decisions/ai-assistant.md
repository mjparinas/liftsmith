# AI assistant: Claude (and other assistants) read the lifter's training, read-only

Part of the decision record. [AGENTS.md](../../AGENTS.md) has the rules that apply to every change.

## What it is (Melvin approved the design, 2026-12-04)

A lifter can connect their own AI assistant (Claude first) to Liftsmith and ask it about their own training: "how is my bench going", "why is today lighter", "what did I do last Tuesday". The assistant reads through our **MCP server** (`POST /api/mcp/`, the official `@modelcontextprotocol/server` package, stateless Streamable HTTP) and **only reads**: no tool logs, changes or deletes anything, and every tool says `readOnlyHint`. It is Pro (`assistantLink` in `PRO_FEATURES`), never for under-18s, and has its own admin kill switch (flag `assistantLink`, on by default). Sign-in stays our own OAuth server (`assistantAuth.ts`).

This is not the in-app **Liftsmith Coach** chat ([Liftsmith Coach](liftsmith-coach.md)): MCP stays **read-only**. Writes and confirm-gated actions live only in the in-app coach.

## How a lifter connects

1. In Claude (Settings › Connectors › Add custom connector), they add `https://www.getliftsmith.com/api/mcp/`. Settings › Connected apps › **AI assistants** shows that address with a Copy button.
2. Claude calls `/api/mcp/`, gets a 401 naming our protected resource metadata, finds our authorization server and sends the browser to `/api/assistant/authorize/`.
3. That redirects into the web app at `#/assistant-consent/<id>` (`AssistantConsent.tsx`), shown even before setup because the browser an assistant opens has often never run the app; the lifter signs in there if needed.
4. The consent screen names the assistant, the site its details come from and where Allow goes back to, what it always reads, four opt-ins (off), and what it never gets. Allow or Don't allow sends the browser back to the assistant.
5. Settings › Connected apps lists each connected assistant (name, what it reads, last read) with Disconnect.

Platform parity: everything is web code plus the server, so Android, iOS and the web app get the same screens. Connecting happens in the assistant's browser, which lands on the website's web app; the phones show the list and Disconnect.

## Our own OAuth 2.1 server (`src/server/assistantAuth.ts`, `assistantClient.ts`)

- **Discovery:** `/.well-known/oauth-protected-resource/api/mcp/` (RFC 9728) and `/.well-known/oauth-authorization-server` (RFC 8414), both rewritten to `/api/assistant/meta/`. No dynamic registration.
- **Clients are Client ID Metadata Documents only** (CIMD): the `client_id` is an https URL on a named host, port 443, with a path, which we fetch ourselves to get the name and redirect URIs. **Public clients only** (our token endpoint offers `none`, PKCE does the rest): a document that lists `token_endpoint_auth_methods_supported` connects when `none` is on that list, whatever its older single `token_endpoint_auth_method` prefers, because the client picks from what both sides support; without the list, the single field must be `none` or absent. ChatGPT's document says `["none", "private_key_jwt"]` with `private_key_jwt` in the single field, and was refused until 2026-12-16 (a lifter's feedback, 2026-12-13); a client that can only sign its requests still can't connect. The fetch is guarded against SSRF: the address is checked at connect time (private, loopback, link-local, CGNAT and other reserved ranges refused, IPv4 and IPv6), no redirects, 5 seconds in all, 16 KB at most.
- **Redirects** must match one the document lists exactly (any port on a loopback address, for desktop apps).
- **PKCE S256 only**, `resource` (RFC 8707) must be our MCP address, `iss` comes back on the redirect (RFC 9207).
- **Codes** last 5 minutes and work once (`UPDATE … RETURNING`); a code used twice revokes everything it gave out.
- **Tokens are opaque and stored only as SHA-256 hashes.** Access tokens (`lsa_…`) last 1 hour and are bound to the resource; refresh tokens (`lsr_…`) last 60 days and rotate on every use, and reusing an old one deletes the link (a stolen refresh token stops working for both sides).
- **The two token kinds never cross:** `sessionOf` (the app's session check) refuses any assistant token, and `/api/mcp/` accepts only access tokens, never a session token.
- **Revocation** (RFC 7009) at `/api/assistant/revoke/`.
- **Consent requests** last 10 minutes and are used once.

## What it can read (`src/server/assistantData.ts` `shareable`, an allow-list)

- **Always (`training`):** workouts and set detail (planned weight and reps, warm-ups, effort, swaps, stretches, gym name, the day's call), notes, feedback, custom exercises (and their muscles in weekly sets), gyms and equipment without a saved position, personal bests and estimated maxes, weekly sets per muscle against their goals, the training block, coach's notes (built only from what it may read), today's plan, body weight, training context (plan source, priorities, favourites, preferences, known maxes, goals, plateau fixes, routines, planned days) and derived progress (Forge Score, DOTS, mastery, muscle recovery, lift trends and the next target).
- **Opt-in, off by default:** **Body composition** (`body`: body fat, tape measurements and fitness tests), **Recovery and readiness** (`recovery`: sleep, HRV, resting heart rate, breathing, steps, VO2 max, the feel check-in, workout heart rate, workouts from other apps, fitness age, today's readiness signals, and the reason for today's call), **Injuries** (`injuries`: logged injuries, rules, graded return, pain, `injuryPct` on sets and the reasons on exercises an injury changed) and **Food totals** (`food`: daily calories, protein, carbs and fat a food app wrote to Health Connect or Apple Health, targets, and TDEE snapshots).
- **Never:** progress photos, cycle and pregnancy details, messages, Friends, coaching chats, email address, payment details, name, gym coordinates, and anything else not on the list. Food stays out unless the lifter turns that opt-in on. Pregnancy mode or cycle tracking on means the readiness reason never leaves the phone at all, and exercises lightened for pregnancy go without a reason.

The profile it sees drops the name, cycle and pregnancy (`assistantProfile`).

## Tools (`src/server/assistantTools.ts`)

`get_overview`, `get_todays_plan`, `list_workouts` (pages of 20, a cursor, filter by date or exercise), `get_exercise_history`, `get_personal_bests`, `get_weekly_sets`, `get_coach_notes`, `get_body_weight`, `get_training_context`, `get_gyms`, `get_progress`, `get_stretches`, `get_custom_exercises`, and with their opt-in `get_body_composition`, `get_recovery`, `get_injuries` and `get_food`. Only the tools the link's scopes allow are listed or callable. Weights are in the lifter's unit, rounded by `weightIn`; weeks are the lifter's calendar weeks in their time zone (from consent or the plan push, else UTC). Extra views live in `assistantReads.ts`.

The numbers come from the same functions as the app (`derive`, `goalStreak`, `muscleSets`, `insights`, `liftMax`, `repBests`, `currentKg`), run on the server over the synced events. A snapshot of the derived numbers is kept per account and scope set (`assistant_snapshots`) and rebuilt when new events arrive or after 10 minutes.

**Today's plan** can't be rebuilt on the server (it needs the gym, recovery and settings the phone plans with), so while an assistant is connected the sync answer says `assistant: true` and the app sends today's plan with its reasons (`pushAssistantPlan`, only when it changed). Nothing is sent when no assistant is connected.

## Limits and checks

- Every MCP request checks, in order: the kill switch, a live link with a valid access token for this resource, and an adult (`isMinor`). A tool call then checks Pro (`accessFor`): losing Pro answers "needs Pro" and keeps the link.
- 60 tool calls an hour and 300 a day per account; 20 authorize requests an hour per address. The token endpoint allows 600 an hour per address, because every Claude user's token calls come from Anthropic's shared addresses and 20 would lock them all out; codes and refresh tokens are single-use and hashed, so guessing gets nothing.
- At most 5 assistants per account; request bodies 8 KB; answers cut at about 40,000 characters.

## Lifecycle

- Signing out of the app leaves links (they belong to the account, not the device). Disconnect in Settings removes one; deleting or resetting the account removes them all (`assistantDeletes`).
- The admin flag `assistantLink` turns the whole thing off at once: MCP answers 503, authorize and consent refuse.

## Privacy

The privacy policy, `public/privacypolicy.html`, the trust centre and `docs/PRIVACY_LABELS.md` say that a connected assistant receives what the lifter chose, under the assistant maker's own privacy policy, and that it's off until the lifter connects one. The consent screen says so too.

## Known gaps

- Consent phishing is possible as with any OAuth flow: the consent screen shows the assistant's site and where Allow goes back to, so a lifter can spot a look-alike.
- ChatGPT's connector limits (Melvin accepted them): Claude is the one we test against.
