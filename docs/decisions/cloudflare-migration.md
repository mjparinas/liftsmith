# Moving Liftsmith from Vercel to Cloudflare (draft plan)

Status: **draft, not approved** (Melvin asked for the plan on 2026-12-20). Nothing here is decided yet. When it is approved, this file becomes the decision record, [Vercel CDN](vercel-cdn.md) gets a note saying its "Stay on Vercel" decision was reversed for Liftsmith (Gradelings and Everyday Pane are not covered), and AGENTS.md's CI/CD, Security and Architecture sections are rewritten in the same change as the cutover.

Goal: run everything Vercel runs for Liftsmith on Cloudflare's own products, with a **staging** and a **production** environment, and lose no data (accounts, synced workouts, gyms, pictures, videos, settings), no links (public pages, invite links, share links, OAuth callbacks, webhooks) and no installed app.

## 1. What Vercel does for us today, and what replaces it

| Today (Vercel) | Where in the repo | Cloudflare replacement |
|---|---|---|
| Next.js 16 server build (pages, 122 `route.api.ts` routes, rewrites, redirects, headers) | `next.config.ts`, `src/app/**/route.api.ts` | **Workers** with static assets, through the OpenNext adapter (`@opennextjs/cloudflare`) or vinext (decision 1 below) |
| CDN for prerendered pages and `public/` (203 MB, 3,698 files + ~6,500 prerendered pages × RSC payloads) | `public/`, `.next` | **Workers static assets** (free, unlimited requests; 100,000 files per version on Paid; **25 MiB per file**) |
| Edge cache for server-drawn pages (`s-maxage` on gym pages, sitemaps, standards, widgets, share cards) | ~20 `s-maxage` headers in `src/server` | Workers **Cache API** / OpenNext incremental cache in **R2** + cache rules. A Worker response isn't cached just because it says `s-maxage` |
| Vercel Schedules (8 jobs) | `vercel.json` `schedules` | **Cron Triggers** on the Worker (`scheduled` handler calling the same route code) |
| `after()` and 300 to 800 s functions (gym import worker, gym refresh, reminders, collect, admin gym and community jobs) | 5 routes, `maxDuration` 30 to 800 | `ctx.waitUntil` for short work (≤30 s after the response); **Workflows** (or **Queues**) for the gym import, AI fix-up and picture mover; cron triggers have 15 min of CPU for hourly+ schedules |
| Vercel Blob, public store (gym logos, photos, website icons, pins clips) | `gymBlob.ts`, `pins.ts`, `pins/studio`, `scripts/pins.mjs` | **R2** bucket with a public custom domain (e.g. `media.getliftsmith.com`) |
| Vercel Blob, private store (form videos, coach voice messages; client uploads, 1-hour signed links) | `formVideos.ts`, `formVideo.ts`, `voiceMessage.ts`, `/api/coach/video`, `/api/coach/voice` | **Private R2** bucket, uploads through **S3 presigned PUT URLs**, playback through presigned GET URLs (1 hour) |
| Turso (libSQL) via Vercel's marketplace connection | `src/server/db.ts` (`@libsql/client`) | **D1** (decision 2 below), or keep Turso over HTTP from the Worker |
| `x-vercel-ip-*` geo headers | `sync`, `db.ts`, `collect.ts`, `gymsNear.ts` | `request.cf` (`city`, `country`, `region`, `latitude`, `longitude`) behind one helper |
| `x-forwarded-for` (client IP for rate limits) | `src/server/http.ts` `clientIp` | **`cf-connecting-ip`**. Must change: on Cloudflare the first `x-forwarded-for` entry can be supplied by the client, which would make every rate limit bypassable |
| Proxy for maintenance mode | `src/proxy.api.ts` | Same proxy through the adapter, or a check at the top of the Worker entry. Static pages stay up either way |
| Vercel Web Analytics | `VercelAnalytics.tsx`, `@vercel/analytics` | **Cloudflare Web Analytics** with the manual beacon (add `static.cloudflareinsights.com` to `SCRIPT_SOURCES`; never the automatic injection, which breaks the hashed CSP). Or drop it: `SiteBeacon` already counts |
| Deployment protection (Vercel Authentication on vercel.app) | Vercel setting | **Cloudflare Access** on `staging.getliftsmith.com` and the `*.workers.dev` URLs (or turn `workers.dev` off) |
| Git integration (deploy on push to `main`) | Vercel project | **GitHub Actions + `wrangler deploy`** (section 4), so only commits that passed CI deploy |
| Runtime logs, deploy history, instant rollback | Vercel dashboard, System tab (`VERCEL_TOKEN`) | **Workers Logs** (+ Logpush if we want retention), **Versions and Deployments**, `wrangler rollback`, gradual deployments |
| Env vars per environment, `VERCEL_ENV`, `VERCEL_GIT_*`, `VERCEL_REGION` | `systemHealth.ts`, `indexnow.ts`, `next.config.ts` | Worker **vars** and **secrets** per environment; our own `APP_ENV`; `GITHUB_SHA` for the commit (already a fallback) |
| Build-time `NEXT_PUBLIC_*` values | 10 names | Set in the GitHub Actions build, **per environment** (staging builds need staging's `NEXT_PUBLIC_SITE_URL`) |

Not on Vercel, and they stay where they are: Resend (email and the Inbox), Stripe, RevenueCat, Firebase/APNs push, Anthropic, Mapbox, Giphy, Google/Apple sign-in, the OAuth connections (Oura, Sonos, and the ones still unset), Pinterest, UptimeRobot, GitHub. Their URLs on our side don't change if the domain stays `www.getliftsmith.com`, which is the main reason to keep the domain and switch only what serves it.

## 2. Decisions for Melvin

1. **Next.js adapter: OpenNext or vinext.** Cloudflare now recommends vinext (Next's API rebuilt on Vite) for new projects. We are not new: Next 16.5 with Turbopack aliases, a deployment adapter for the CSP (`scripts/csp-adapter.mjs`), 122 routes and `proxy.api.ts`. **Recommendation: OpenNext** (`@opennextjs/cloudflare`), the mature adapter that builds from a normal `next build`, and try vinext in a spike only if OpenNext fails on Next 16.5. Either way, `npm run build:static` (the apps) is untouched.
2. **Database: D1 or keep Turso.** D1 is the Cloudflare equivalent and is what "everything on Cloudflare" means, but it has hard limits Turso doesn't: **10 GB per database (can't be raised)**, **100 bound parameters per query**, 100 KB per statement, 2 MB per row, 30 s per query, single writer, and a different client API (`env.DB.prepare().bind()`, `batch()`). We build `IN (?, ?, …)` lists in about 60 places in `src/server`, and the gym table (every gym in the world) is the biggest thing in the database. **Recommendation:** measure the database first (Admin › System already samples its size). If it is comfortably under 10 GB, go to D1 in two steps: move compute with Turso still the database (Turso works from a Worker over HTTP with `@libsql/client/web`), then move the data to D1 in a second, separate cutover once `db.ts` has a D1 driver and every query passes the limits. If it is near 10 GB, keep Turso (or split gyms into their own D1 database).
3. **Staging is new.** Today staging is a branch, and nothing is deployed from it (preview deployments are off). The plan gives staging its own Worker, database, buckets and secrets at `staging.getliftsmith.com`, behind Cloudflare Access. It costs little on Cloudflare, but it means a second set of every secret and test-mode keys for Stripe, RevenueCat and OAuth apps (section 5).
4. **Cloudflare proxy on.** [Vercel CDN](vercel-cdn.md) said "Cloudflare stays DNS only". A Worker on our domain needs the orange cloud. Keep Rocket Loader, Email Obfuscation, Auto Minify, Mirage and any HTML rewriting **off** (they break the hashed CSP, the reason the earlier decision was made).
5. **Big files.** `public/piper/voices/en_US-amy-low.onnx` is 60 MB, over the 25 MiB asset limit. Serve it from R2 at `media.getliftsmith.com` with a year's immutable cache and CORS, or split it into parts the app joins.

## 3. Environments

| | Staging | Production |
|---|---|---|
| Git branch | `staging` | `main` |
| Worker | `liftsmith-staging` | `liftsmith` |
| Host | `staging.getliftsmith.com` (Access: only us) | `www.getliftsmith.com`, `getliftsmith.com` → `www` redirect |
| Database | `liftsmith-staging` (D1) or a Turso staging database | `liftsmith` (D1) or the main Turso database |
| R2 | `liftsmith-media-staging`, `liftsmith-private-staging` | `liftsmith-media`, `liftsmith-private` |
| Cache / KV / Queues / Workflows | own set, `-staging` suffix | own set |
| Cron triggers | off, or a slower copy for testing (no emails to real people: staging data is seeded, never a copy of production) | as today |
| Stripe, RevenueCat | test mode / sandbox | live |
| Emails | Resend with a staging sender, only to `@getliftsmith.com` addresses (an allow list in code) | as today |

One `wrangler.jsonc` with `env.staging` and `env.production`, and both are deployed by GitHub Actions. PR preview URLs (Workers preview URLs per version) stay **off**, matching today's decision, but are one setting away.

## 4. CI/CD and GitHub Actions

- **`ci.yml`**: unchanged checks. Add an OpenNext/Workers build step (`opennextjs-cloudflare build`) so a pull request fails if the Worker bundle breaks or goes over size, and keep `scripts/bundle-check.mjs` pointed at the new output. Add a `wrangler deploy --dry-run` so binding and config mistakes fail before merge.
- **New `deploy.yml`**: 
  - after "CI passed" on a push to `staging` → build with staging's public values → `wrangler deploy --env staging`;
  - on a promotion to `main` → build → `wrangler deploy --env production`. A merge made with `GITHUB_TOKEN` fires no workflows, so `promote-staging.yml` dispatches it the same way it dispatches `release.yml` today (or the deploy becomes a job in `release.yml`).
  - D1 migrations (if D1): `wrangler d1 migrations apply --env <env> --remote` before the deploy. Today the schema check runs on the first query (`migrate` in `db.ts`); keep that or move to D1's migration files (simpler and safer on D1: one run per deploy, not per cold start).
  - smoke test after deploy: `/api/health`-style check, the home page, one gym page, one share link, sync with a test account.
- **Secrets in GitHub**: `CLOUDFLARE_API_TOKEN` (scoped to Workers, D1, R2, KV, Queues, Workflows for this account only) and `CLOUDFLARE_ACCOUNT_ID`, in two GitHub **environments** (`staging`, `production`) with production requiring the `main` branch. Public build values (`NEXT_PUBLIC_*`) as environment **variables** there.
- **`pins.yml`**: it uploads clips to Vercel Blob through our `/api/pins/studio` client token. Switch it to an R2 presigned PUT from the same route; GitHub OIDC (`githubOidc.ts`) stays, and its audience follows `SITE_URL`.
- **`release.yml`**: the Android and iOS builds don't touch Vercel. They point at `SITE_URL`, which doesn't change. Optional: a staging Android debug APK in CI pointed at `staging.getliftsmith.com` to test native code against staging.
- **Remove**: Vercel's GitHub app and its checks on the repo, Vercel-specific comments in `promote-staging.yml`, the `vercel.json` file, `adapterPath`/`NEXT_ADAPTER_PATH` (the CSP must still be added: `postbuild`'s `scripts/csp.mjs` runs before OpenNext bundles `.next`, which needs a check in `csp.test.ts` that the bundled pages carry the policy, because on Vercel the first attempt silently added it to 0 pages).
- The ruleset "staging needs CI passed" and the nightly promotion stay as they are.

## 5. Secrets and settings to move (every one, per environment)

Vercel **Sensitive** values can't be read back out of Vercel. Before starting, collect each from its source (Stripe, Resend, Turso, Firebase, Apple, Google, Anthropic, Mapbox, Pinterest, Giphy, UptimeRobot, Search Console, Bing, Oura, Sonos) or from a password manager, and rotate the ones we can while we're at it.

From `SETTINGS` in `src/lib/systemHealth.ts` (the System tab's list):

- **Database**: `DATABASE_URL`, `DATABASE_AUTH_TOKEN` (and `TURSO_*`), or a D1 binding instead. `DATABASE_SIZE_LIMIT_MB`.
- **Blob → R2**: `BLOB_READ_WRITE_TOKEN`, `VIDEO_BLOB_READ_WRITE_TOKEN` / `VIDEO_BLOB_STORE_ID` are replaced by R2 bindings plus an R2 S3 key pair for presigning (`R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_ACCOUNT_ID`) and `MEDIA_URL`.
- **Site and jobs**: `NEXT_PUBLIC_SITE_URL`, `CRON_SECRET` (cron triggers call our code directly, so it's only needed for the self-kick and manual runs), `ANALYTICS_SECRET`, `LAUNCH_DATE`, `REVIEW_SIGNIN_CODE`, `NEXT_PUBLIC_GOOGLE_PLAY_URL`, `NEXT_PUBLIC_APP_STORE_URL`.
- **Email**: `RESEND_API_KEY`, `MAIL_FROM`, `MAIL_POSTAL_ADDRESS`, `REMINDER_SECRET`, `FEEDBACK_TO`, `FEEDBACK_FROM`, `ADMIN_FROM`, `RESEND_INBOX_API_KEY`, `INBOX_DOMAINS`.
- **Admin**: `ADMIN_EMAILS`, `DIGEST_TO`, `SUPPORT_EMAILS`, `TWO_FACTOR_KEY` (**must be the same value**, or every staff two-step secret is unreadable), `ADMIN_2FA`, `ANTHROPIC_API_KEY`.
- **Sign-in**: `NEXT_PUBLIC_GOOGLE_WEB_CLIENT_ID`, `GOOGLE_CLIENT_IDS`, `NEXT_PUBLIC_GOOGLE_IOS_CLIENT_ID`, `NEXT_PUBLIC_APPLE_SERVICES_ID`, `APPLE_CLIENT_IDS`, `APPLE_TEAM_ID`, `APPLE_KEY_ID`, `APPLE_PRIVATE_KEY`.
- **Money**: `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, the 9 `STRIPE_PRICE_*`, `STRIPE_CONNECT_WEBHOOK_SECRET`, `REVENUECAT_WEBHOOK_SECRET`.
- **Connections**: `{STRAVA,GARMIN,OURA,WHOOP,WITHINGS,POLAR,CONCEPT2,SONOS}_CLIENT_ID` / `_CLIENT_SECRET` (only Oura and Sonos are set).
- **Push**: `FCM_SERVICE_ACCOUNT_JSON`, `APNS_KEY_P8`, `APNS_KEY_ID`, `APNS_TEAM_ID`, `APNS_TOPIC`, `APNS_SANDBOX`.
- **Other services**: `GIPHY_API_KEY`, `MAPBOX_TOKEN`, `GOOGLE_SERVICE_ACCOUNT_KEY`, `SEARCH_CONSOLE_SITE`, `BING_WEBMASTER_API_KEY`, `BING_SITE_URL`, `PINTEREST_APP_ID`, `PINTEREST_APP_SECRET`, `UPTIMEROBOT_API_KEY`, `GITHUB_TOKEN`.
- **Goes away**: `VERCEL_TOKEN`, `VERCEL_ENV`, `VERCEL_REGION`, `VERCEL_PROJECT_ID`, `VERCEL_TEAM_ID`, `VERCEL_GIT_*`. Replaced by `CLOUDFLARE_API_TOKEN` (read-only, for the System tab's deploy history and secret list), `APP_ENV`.
- **Size limits to check**: Worker secrets are 5 KB each and 128 per Worker. `FCM_SERVICE_ACCOUNT_JSON`, `GOOGLE_SERVICE_ACCOUNT_KEY` and `APPLE_PRIVATE_KEY` must each fit (they should; a service account JSON is about 2.3 KB). Large ones can live in Secrets Store.
- `systemHealth.test.ts` fails on any unlisted variable, so `SETTINGS` and `NOT_SETTINGS` change in the same change as the code.

## 6. Data migration

Everything lifters care about lives in four places. Their phones keep the event log too (offline-first), so the sync design already tolerates a short pause: changes wait in the outbox and go up when the server answers.

1. **The database** (Turso): accounts, `sync_events` (every synced workout and set), `sync_records` (profiles, gyms), Friends, coaching, gyms and gym places, emails log, flags, seasons, share links (with their card images as BLOBs), pins queue, job runs.
   - Rehearse first: `turso db shell <db> .dump` → strip `BEGIN`/`COMMIT` → split any `INSERT` over 100 KB → `wrangler d1 execute --remote --file` into **staging**, then compare row counts and checksums per table with a script (count, `max(seq)`, a hash of ids per table). Time it; that time sets the maintenance window.
   - Cutover: turn **maintenance mode** on (it exists: `proxy.api.ts` answers 503 and the apps retry), take the final dump, import into production D1, verify counts, point production at it, maintenance off. Keep Turso read-only for 30 days as a fallback, then a final archive dump to R2.
   - If we keep Turso for step one, there is no data move at the compute cutover at all.
2. **Public pictures** (Vercel Blob, public): list every blob with `@vercel/blob` `list()`, copy each to R2 under the **same pathname**, then rewrite stored URLs in the database (`*.public.blob.vercel-storage.com/…` → `media.getliftsmith.com/…`) with one `UPDATE … REPLACE()` per column, run on a copy first. `pins.ts` checks the Blob hostname; it changes too. Pictures still inside the database (the mover hasn't finished) move with the database.
3. **Private videos and voice messages** (Vercel Blob, private): same copy, into the private bucket. Only the newest 12 per coach and client exist, so it's small. Links are made fresh each time (1 hour), so no stored URL changes, only the stored pathnames, which we keep.
4. **Analytics history**: Vercel Web Analytics can't be exported in full; export what the dashboard allows (CSV) or accept the gap. Our own counter (`SiteBeacon`, in the database) moves with the database.

Never moves: progress photos (they never leave the phone), and local workout data (already on each phone).

## 7. Code changes (in order)

1. `src/server/http.ts` `clientIp` → `cf-connecting-ip` (falling back to `x-forwarded-for` only off Cloudflare), with a test that a spoofed `x-forwarded-for` can't change the key.
2. A `geo(req)` helper over `request.cf` replacing the 4 files that read `x-vercel-ip-*`.
3. A storage module behind one interface (put, delete, head, presigned upload, presigned read, public URL) with an R2 implementation, replacing `@vercel/blob` in `gymBlob.ts`, `formVideos.ts`, `pins.ts`, `pins/studio`, and the client code in `formVideo.ts`, `voiceMessage.ts` and `scripts/pins.mjs` (they go from Blob's client upload to a plain `PUT` to a presigned URL).
4. Background work: `after()` → `waitUntil` for `collect`, admin community and gym places (short); the gym import worker, AI fix-up and picture mover become a **Workflow** (each step a batch, retried on its own), started by the cron trigger and by Admin › Gyms. Check memory: Workers have **128 MB** (Vercel functions have far more), so the world gym import must stream, never hold a whole country in memory.
5. `assistantClient.ts` uses `node:dns` and `node:https` for its SSRF guard. Workers can't reach private addresses anyway; replace with `fetch` plus the hostname checks, and test it.
6. `db.ts`: a driver interface with libSQL and D1 implementations, `batch` mapped to D1 `batch()`, every `IN (…)` list chunked to ≤100 parameters (a lint rule or a runtime assert in tests), and the 50 MB result limit checked on admin exports.
7. Caching for server-drawn pages: a small `cached(req, ttl, fn)` over the Workers Cache API, used where we send `s-maxage` today. Without it every gym page view runs the Worker and reads the database.
8. Static asset headers: security headers, `Content-Language` and the `apple-app-site-association` content type must reach **static** files too. With OpenNext, static files are served before the Worker runs, so they go in a generated `_headers` file (100-rule limit) or `run_worker_first` for those paths. Test with `curl -I` on a prerendered page in each language.
9. System tab: Vercel deploy history and env targets → Cloudflare's Workers deployments and secret names APIs; status links (Vercel → Cloudflare); `VERCEL_ENV` → `APP_ENV`; `indexnow.ts` production check.
10. `gymClaims.ts` and `gymImportJobs.ts` treat `vercel.app` hosts specially; add `workers.dev` and the staging host.
11. Cron: a Worker `scheduled` handler mapping each cron expression to the route's code (`reminders`, `admin`, `digest` ×2, `gym-refresh`, `gym-imports`, `crew`, `pins`). Every job is already safe to run twice (scheduled-jobs.md), which still matters: cron triggers can also fire twice.
12. Remove `@vercel/analytics` and `@vercel/blob`, `vercel.json`, the `VercelAnalytics` component (or swap in Cloudflare's beacon).

## 8. Domain, DNS and outside services at cutover

- DNS is already on Cloudflare. Add the Worker as a **custom domain** for `www.getliftsmith.com` (proxied), an apex redirect rule, `staging.getliftsmith.com`, `media.getliftsmith.com` (R2). SSL mode Full (strict), HSTS stays (the header already sends it), lower the TTL a day before.
- **Leave email DNS alone**: Resend's MX (inbound Inbox), SPF, DKIM and DMARC records, and Search Console / Bing verification TXT records.
- Turn **off**: Rocket Loader, Email Obfuscation, Auto Minify, Mirage, Bot Fight Mode (it blocks the native apps, webhooks, GitHub OIDC uploads and AI assistant clients). Use WAF custom rules and rate limiting rules instead if bots become a cost.
- Same domain, so these need **no change** for production: Stripe webhooks (both), RevenueCat webhook, Oura and Sonos redirect URIs, Google and Apple sign-in origins, Pinterest redirect, the AI assistant's OAuth metadata, the Claude connector, Android App Links (`assetlinks.json`) and iOS universal links, Mapbox token URL limits, invite and share links, links in sent emails, push routes.
- For **staging**, add: Stripe test-mode webhooks to `staging.getliftsmith.com`, a RevenueCat sandbox webhook, staging redirect URIs and origins on the Google, Apple, Oura, Sonos and Pinterest apps, staging on the Mapbox token's allowed URLs.
- UptimeRobot monitors: unchanged URLs, add staging. Search Console and Bing: nothing (same host); watch crawl errors for a week.
- Native apps: nothing to ship. They call `www.getliftsmith.com`, CORS origins stay `NATIVE_ORIGINS`.

## 9. Order of work

1. **Spike (1 to 2 days):** OpenNext build of this repo on a scratch Worker; list what breaks (Next 16.5 support, Turbopack aliases, proxy, CSP, bundle size, cold start, the 128 MB limit on a gym import batch). Go or no-go, and OpenNext or vinext.
2. **Code changes** behind flags so Vercel keeps working: IP, geo, storage interface (Blob still the default), cron entry, background work, caching, headers. Merged to `staging` and deployed to Vercel as today.
3. **Staging on Cloudflare:** accounts, buckets, database (seeded, or a scrubbed copy), secrets, Access, `deploy.yml`. Run the whole browser suite (`e2e*.mjs`) against `staging.getliftsmith.com` plus a native debug build pointed at it.
4. **Rehearsal:** copy Blob to R2 and the database to staging's store; time it; verify counts.
5. **Production cutover** (a quiet hour, Pacific night): maintenance on → final copy of Blob deltas and database → verify → switch the custom domain → smoke tests → maintenance off. Rollback is pointing DNS back at Vercel, which stays deployed and untouched for two weeks (the database is the one thing that must not be written by both: keep Vercel's project in maintenance mode after the switch).
6. **Second cutover, Turso → D1**, if we chose the two-step path.
7. **Clean-up after 30 days:** delete the Vercel project (Gradelings and Everyday Pane stay on the team), archive Turso, update AGENTS.md, [Vercel CDN](vercel-cdn.md), [Scheduled jobs](scheduled-jobs.md), [Database reads](database-reads.md), [Speed](speed.md) and [Trainer mode](trainer-mode.md) "Form videos".

## 10. Costs (to confirm with real numbers before deciding)

Workers Paid is $5 a month with 10 million Worker requests and 30 million CPU-ms included, then $0.30 per million requests; **static asset requests are free and unlimited**, which removes the line that drove [Vercel CDN](vercel-cdn.md) (Liftsmith was 2.5M requests and 27 GB in that cycle). R2 has no egress fees. D1 bills rows read and written like Turso does, so the indexed-query rules in [Database reads](database-reads.md) still matter. Pull last month's Vercel and Turso invoices and compare line by line before the go/no-go.
