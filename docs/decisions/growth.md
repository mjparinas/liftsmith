# Growth: organic, the Hevy way

Part of the decision record. [AGENTS.md](../../AGENTS.md) has the rules that apply to every change and the list of topics. Record decisions about this topic here, in the same change as the code. Marketing channels, the creator program and the rules we hold in marketing are in [Marketing and growth](marketing-and-growth.md); website traffic and SEO are in [Public pages and SEO](public-pages-and-seo.md). This file is the strategy that ties them together, and the list of what to build next for growth.

## Decided

- **Follow Hevy's model** (Melvin, 2026-11-12: "Can we try to follow Hevy's growth strategy? Organic growth, minimal spend, customer delight"). Growth comes from the product and the people who use it, not from buying installs. Still no paid ads and no ads in the app, ever ([Marketing and growth](marketing-and-growth.md), [Money](money.md)).
- **Who we grow through** (Melvin, 2026-11-12): regular gym users, trainers and their clients, and gyms themselves. The other groups below are Claude's suggestions until Melvin picks.
- **What to build and do** (Melvin, 2026-11-12: "do 1, 2, 3, agree with 4, 5, 6, 7, 8"): items 1, 2, 3, 5, 6 and 10 of the ranked list below are built (each has its own section under "Built"), 4 is the gym thread's with the spend suggestion agreed, and 7 and 8 are for Melvin to do in the store consoles and partner sites (checklists under "Still for Melvin" and in [Open items](open-items.md)). 9 waits.
- **Gyms: claimed gyms, a gym finder and gym pages, with a poster and QR stand** (Melvin, 2026-11-12). Being built in its own thread ("Let gyms claim their page and find gyms"); its decisions go in that thread's own topic file, not here. This file only says how it fits the growth plan (below).

## What Hevy did (sources, read 2026-11-12)

- About 2 million downloads in its first four years on roughly $15k of ad spend in total, half of them in the last five months of that span: word of mouth plus the App Store and Google Play algorithms rewarding retention and ratings ([RevenueCat, Sub Club podcast with Guillem Ros, 2023](https://www.revenuecat.com/blog/growth/guillem-ros-hevy-podcast)).
- Bootstrapped. Pro priced low on purpose (about $3 a month, $24 a year at the time), which means low revenue per user, so they **"doubled down on virality"**: the social feed made people follow each other, and those follows formed communities that brought friends in (same source).
- A generous free app (unlimited logging) so nobody has a reason to leave for a cheaper tracker; Pro for the extras ([Starter Story, 2024](https://www.starterstory.com/hevy-breakdown), lower confidence).
- Exercise library pages and a blog for search traffic (same, lower confidence), and later **Hevy Coach**, a separate paid product for personal trainers whose clients use the free Hevy app, so every coach brings their clients.

What we take from it: the loop that matters is **a lifter brings a friend because training together in the app is better**, plus **people who bring a crowd** (coaches, gyms, creators) getting something for it. Low price and a generous free tier make the recommendation easy to give. Delight is what makes people give it.

## What we already have (2026-11-12)

| Loop | Built |
| --- | --- |
| Friend to friend | Friends tab: feed, likes and comments, invite links and QR "Scan to follow" (mutual follow, Play install referrer carries the invite), challenges, clubs and gym crews, monthly challenge for everyone, friend coach's notes ([Friends](friends.md)) |
| Share outward | Share cards for workouts, PRs, badges, levels, progress and recaps; public links with previews and a "Try Liftsmith" button ([Sharing](sharing.md)); shared routine links ([Programs](programs.md)); public profiles `/u/<handle>/` |
| Coach brings clients | Trainer mode out of Labs: coaching is Pro, being a client is free, invite links that skip most of setup, `/coaches/` page in six languages ([Trainer mode](trainer-mode.md)) |
| Creator brings followers | Creator codes: 30% of net for 12 months, 30-day trial for followers, `/c/<code>/` landing ([Marketing and growth](marketing-and-growth.md)) |
| Search | 2,000+ exercise pages, guides, 50+ blog posts, tools and embeddable calculators, compare and import pages, home and pricing in six languages ([Public pages and SEO](public-pages-and-seo.md)) |
| Gym to lifter | Share a gym's kit as a link, and a nearby gym list from lifters who opt in ([Gym sharing](gym-sharing.md)); claiming, gym pages and the QR stand are being built now |
| Switching | CSV import from Strong, Hevy, Fitbod, StrongLifts and JEFIT |
| Delight | Coach's notes with reasons, juice (sounds, haptics, bursts, mascot), achievements, levels, streaks, anniversaries, month and year recap, seasonal challenges |
| Measuring | First-touch UTM on the website and Play install referrer on Android (`analyticsSchema.ts`), tagged sources `share`, `invite`, `coach`, `creator`, `profile` |

So the loops exist. What's missing is mostly the **reward for bringing people**, the **ask at the right moment**, and the **official side of gyms** (claiming, pages, the stand).

## Who else (suggested segments)

Ranked by how cheaply we can reach them and how well the app already serves them.

1. **People switching from another app.** Fitbod over its price, Strong and Hevy users who want the plan made for them. Import is built and the compare pages exist; the reach is search and Reddit.
2. **Home and garage gym owners.** Equipment matching and the plate solver fit exactly; they gather in a few big communities (r/homegym, garage gym YouTube). Home gym equipment brands and YouTubers are natural creator-code partners.
3. **Lifters coming back from an injury, and physiotherapists.** Injury mode plans around what hurts. A physio who hands a patient a free app with a "train with your coach" link is a trainer in all but name; the coach side already works for them.
4. **Women who lift.** Cycle-aware readiness, the female 3D figure, and a lot of under-served search terms. Reach: creators.
5. **Lifters over 40.** Fitness age, fitness tests, joint-friendly swaps, age-adjusted strength score. Reach: search ("strength training over 40" posts exist) and older-lifter creators.
6. **University and college strength clubs, and campus rec centres.** One club leader brings 30 to 100 lifters through a club link; dense, social, and they switch apps together.
7. **People training for a physical test** (police, fire, military). A fixed date and fixed lifts suit blocks and the goal planner; a small set of very specific search pages.
8. **Wearable owners** (Garmin, Apple Watch, Wear OS, Oura, WHOOP). The watch apps and connections are a reason to pick us; their forums and connect-app directories list partner apps for free.
9. **Gym staff and front desks.** Not a segment that pays, but they hand the new member the app on day one. Covered by the gym program.

Not recommended: corporate wellness (sales-led, slow, needs a team) and school teams under 16 (age rules and consent).

## Recommendations, ranked

Ranked by expected growth per hour of Melvin's time and per dollar. Each says whether it's **build** (Claude writes the code) or **do** (Melvin, with Claude drafting). Nothing here is decided until Melvin picks.

1. **Ask for a store rating at a happy moment (built 2026-11-12; widened 2026-12-08).** The stores' own review prompt (Play In-App Review, `SKStoreReviewController` on iOS, nothing on the web) after a moment of delight: a PR, level-up, badge, weekly goal, earn-back, season tier/challenge, workout-count or 30-day milestone; cool-off after discard/feedback/paywall/crash/trial lapse; Settings › Help › Rate Liftsmith opens the listing. Never during a set, at most once every 90 days and only after a week of use. It never asks for a good rating or rewards one (store rules and our marketing rules). Native code on both phones.
2. **Give a month, get a month (build, medium).** A friend who joins through an invite link and finishes three workouts gives both of them a month of Pro, up to 12 months earned a year. It rides on what exists: invite codes, mutual follows, and server-side Pro grants on the account (`pro_grants`, the way lifetime codes work), so it works on Android, iOS and the web and needs no store offer. The three-workout bar stops fake accounts paying out. This is the reward Hevy's loop didn't need because its price was so low; ours is higher, so a reward helps.
3. **Coaches with active clients get Pro free (build, small).** A coach with 3 or more clients who trained in the last 14 days gets Pro on the account for as long as that holds. Hevy charges coaches separately; we'd pay them in Pro for bringing people, which turns every coach into a recruiter. Pairs with a short outreach list to local trainers and physios (do).
4. **The gym program (separate thread, build plus do).** Claimed gyms, the gym finder, gym pages and the QR stand are the most local loop we have: a lifter scans the stand, the gym and its equipment are picked, and they see who else trains there. Suggestions for that thread: claimed gyms get a club and leaderboard of their own for members who opt in; the gym page shows "N lifters train here" only above a small floor (say 10) so nobody can be singled out; **start with a free printable poster PDF** the gym prints itself and ship the plastic stand only to claimed gyms with 20+ lifters, so spend follows proof (a stand plus shipping is roughly $15 to $30 each).
5. **Liftsmith Wrapped in late December (build small, do).** The year recap already exists and opens from 26 December. Give it a story-sized share card set (top lift, total volume, sessions, strongest month, "stronger than in January") built for Instagram stories, and a one-week push to share it. Spotify-style year-ends are the cheapest viral moment of the year, and this one is six weeks away.
6. **"You asked, we built it" (build small, do).** Hevy's community stuck because users felt heard. When a release ships something from feedback, `#/whats-new` (and the web page) credits "asked for by lifters", and the feedback sender gets a short email or in-app note saying their idea shipped. Costs nothing and makes fans who tell others.
7. **Store listing experiments (do).** Play Console store listing experiments on the icon, first screenshot and short description, one at a time, plus the listing in all six languages. Free, and it compounds with every visitor search and the gym program send.
8. **Partner directories (do, after Play approval).** Garmin Connect IQ store, Health Connect and Apple Health app lists, Oura and Withings partner pages, AlternativeTo, SaaSHub, Product Hunt. Each is a free, permanent link from a page lifters already visit.
9. **A public routine library (build, larger, later).** Shared routines become indexable pages (`/routines/<slug>/`), opt-in, with the builder's handle, like Hevy's explore. Good for search and for creators, but it needs moderation first, so it waits until Friends has real users.
10. **Campus clubs (built, 2026-11-22).** Free Pro for the club leader while their club has enough members training. The gym program is live, so this shipped. See Built.

## Built

### Store rating at a happy moment (item 1, 2026-11-12)

- **When** (`shouldAskRating` in `src/lib/rateApp.ts`): on the Done screen, 3.5 s after the celebration starts, when this workout brought a happy moment (below), the lifter has finished at least 3 workouts, the first was at least 7 days ago, and we haven't asked in the last 90 days (`liftsmith.ratingAsked` in localStorage; without storage we never ask). Never during a set. A 30-day challenge milestone (days 7, 15, 21 and 30) can ask the same way from the challenge screen.
- **How:** the stores' own prompt only. Android: Play In-App Review (`StoreReviewPlugin.java`, `com.google.android.play:review`); iOS: `SKStoreReviewController.requestReview(in:)` (`StoreReviewPlugin` in `DelightPlugins.swift`). The stores decide whether it really appears (Apple at most three times a year) and never tell us, so nothing else depends on it. The web has no store and skips it.
- **The words are the store's,** so there's no text of ours to translate and nothing that asks for a good rating or rewards one (Google Play and App Store rules; [Marketing and growth](marketing-and-growth.md)).

#### Wider moments, cool-off and Rate Liftsmith (2026-12-08)

Melvin: after a few exercises, ask at a milestone like a PR in a way that tends toward a positive rating — without a "loving it?" filter (Apple treats filtered feedback as review manipulation).

- **Happy moments now** (still the store's own prompt only): a new PR, a level-up, a badge, the weekly goal met, earn-the-week-back saved, a new season tier, a season challenge finished, a workout-count milestone (10, 25, 50…), or a 30-day challenge milestone (7 / 15 / 21 / 30). Ordinary finishes still never ask.
- **Cool-off** (`noteRatingCool`, 14 days, `liftsmith.ratingCool`): don't ask after a discarded workout, in-app feedback sent, the paywall closed without Pro (not setup's "Not now", which is the normal way onto the free plan before any workout; an older version's cool-off recorded at `profile.pro.declinedAt` is ignored, 2026-12-27), a screen crash that reached the crash UI, or a trial that lapsed in that window (`trialLapsedRecently`). Timing for delight; never a sentiment gate before the store prompt.
- **Leaving Done early** (2026-12-27): if the lifter leaves Done before the 3.5 seconds are up, or a dialog is open or the app is hidden then, `deferRating` keeps that moment for up to two minutes and asks once they are on Today or Done with no workout and no dialog open. The same rules apply (happy moment, three workouts, a week, 90 days, cool-off).
- **Settings › Help › Rate Liftsmith** (`openStoreListing`): user-initiated link to the Play or App Store listing when we have a URL (Play is live; App Store when `NEXT_PUBLIC_APP_STORE_URL` is set). Opens in the in-app browser on the phones. Not the system prompt, never asks for stars, searchable in Settings.

### Give a month, get a month (item 2, 2026-11-12)

- **The deal:** when a friend joins through a lifter's invite link (Friends › People › Invite a friend, or Scan to follow) and then finishes three workouts, both get a month of Pro. People sees "When a friend joins with your link and finishes three workouts, you both get a month of Pro." under Invite a friend, and the invite screen tells the friend the same.
- **Guards** (`EARNED` in `src/server/earnedPro.ts`): only an account made in the 30 days before it accepts counts, and only its first accepted invite (`invite_accepts`, one row per friend). Only workouts finished after accepting count (`sessionEnd` events synced to the account). A lifter earns at most 12 months in any 365 days from invites; every friend still gets theirs. Settled when the friend syncs a finished workout (`settleReferral`, called by `/api/sync/`), claimed in one statement so two syncs can't pay twice.
- **Where the Pro lives:** on the account, like lifetime codes: rows in `earned_pro` (30 days each), laid end to end from when each was earned (`earnedUntil`). `accessFor` gives `via: "referral"` after the paid sources, so every device and the web learn it on the next sync, with no store offer. The Pro screen says "Pro comes with your account, earned by inviting friends." Deleting the account deletes its earned months and any invite still waiting to pay out.
- **A push when a month lands** (since 2026-11-14, below): both hear about it; the Pro screen and the unlocked features show it too.

### The invite loop (2026-11-14)

Melvin picked "set up a referral or share loop so friends invite friends" (2026-11-14). The reward above already existed; this closes the loop around it so lifters see it, share it at good moments, and hear when it pays.

- **More places to share the link, all the same link** (`src/lib/referral.ts`; the code is kept on the device as `liftsmith.inviteCode` until a day before it expires, so sharing never waits on the network): Friends › People › Invite a friend (as before), **Done › Share or save › Invite a friend to train with you** (lifters in Friends), and **every share card**: the share sheet has an **Add my invite link** switch (on by default, remembered with the other share choices) that sends the link along with the picture (`shareCanvas`'s `url`). One control per destination: each is a different screen or sheet.
- **Your invites** (Friends › People, under Invite a friend; `YourInvites` in `Invites.tsx`, social op `invites`, `inviteStatus` in `earnedPro.ts`): each friend who joined with the lifter's link with what's left ("1 of 3 workouts done. 2 more and you both get a month of Pro.") or that it paid, the months earned and when Pro runs until, and the 12-a-year cap once reached. A lifter who joined through someone's link sees their own side: whose link, and how many workouts are left. Nothing shows until someone has joined. Kept on the device with `liveRead`, so it opens offline.
- **A push to both when the month lands** (`referralFriend` opens Pro, `referralInviter` opens Friends; `notifyPlain`, six languages in `push.ts` text). The inviter isn't pushed once they've hit the yearly cap, since nothing was added for them.
- **Admin switch** `referralReward` (on by default). Off: invites still connect friends, nothing new pays out (an invite waiting to pay pays once it's back on), and the app stops mentioning the reward. The amounts stay in `EARNED`.
- **Under 18** (school-teams.md): they can still invite friends, but the app never mentions the reward to them (the server's `reward: false` from `isMinor`, and `isTeen` on the device), they get no reward push, and the share sheet never adds an invite link to their cards, because a card can be posted anywhere and an invite makes whoever opens it a mutual follow.
- **Measured** as `social_invite` with a detail of where it was shared from (`people`, `done`, `card`), next to the existing invite installs.
- Pure web code plus server pushes that already go to both phones, so Android, iOS and the web app get it together.

### An invite in every link (2026-11-16)

Melvin, 2026-11-15: "all share functionality should include the users share link for tracking and benefit purposes. Do share links have invite in the URL? It should so people can easily see what it does."

- **The invite link says invite:** `www.getliftsmith.com/invite/<code>` (`inviteUrl` in `src/lib/inviteLink.ts`). On the website it's a server redirect to `/app/#/invite/<code>` (`src/app/api/invite/`, a rewrite in `next.config.ts`, `noindex`); on Android it's in the verified App Links filter (`pathPrefix="/invite"`), so the app opens straight onto the invite; Google Play still carries the code as the install referrer. The old `/app/#/invite/<code>` links keep working.
- **Every share carries it, for lifters in Friends:** share cards (printed on the card as `getliftsmith.com/invite/<code>` and sent with it, behind the Add my invite link switch), the screenshot sheet, shared routines and gyms, a workout remix link, a profile link and a public card link (`/w/<id>/`) all get `?invite=<code>` added (`withInvite`). Whoever opens one is offered the follow as with any invite; the app keeps the code from its own address (`catchInviteInAddress`) or an App Link (`keepInviteFrom`) unless an invite is already waiting, and takes it out of the address. One hook decides for every screen (`useShareInvite`): Friends on, the lifter in Friends (or a code kept), and not under 18.
- **Server pages pass it on:** a `/w/<id>/` or `/u/<handle>/` page opened with `?invite=` adds it to its links into the web app and swaps its Google Play badge's referrer for the invite one (`withPageInvite` in `siteFrame.ts`). The site sets no cookies, so the links carry it.
- **Codes last a year now:** a code printed on a card has to keep working, so a live code lasts 365 days and up to 1,000 people (was 30 days and 50), and is renewed for another year once it has less than 11 months left (`INVITE` in `src/server/social.ts`). A code is still only an offer to follow each other, and the reward stays capped at 12 a year.
- **Under 18:** no invite link on anything they share, as before.
- Measured as before (`social_invite`, now also from `link` and `screenshot`).

### Coaches with 3+ active clients get Pro free (item 3, 2026-11-12)

- A coach (`coach_links`) with 3 or more clients who each finished a workout in the last 14 days has Pro for as long as that holds (`coachEarnsPro`, worked out on every access check, nothing stored). `via: "coach"`; the Pro screen says "Pro comes with your account while 3 or more of your clients are training." Coaching (Settings › Coaching) says so under the invite code: "Pro is free for you while 3 or more of your clients are training (each with a workout in the last 14 days)."
- A coach needs Pro to start coaching, so the first clients come during the trial or a paid month; after that, three training clients keep it free. Being a client stays free ([Trainer mode](trainer-mode.md)).

### Year in lifting as story cards (item 5, 2026-11-12)

- The recap's share sheet (`Recap.tsx`, month or year) offers the **summary** card plus highlight cards (workouts, lifted, PRs, most-done lift) for story size. Same privacy as every card ([Sharing](sharing.md)).
- **Forged** (2026-12-07): the late-December year experience is now the **Forged** flipbook (`#/forged/YYYY`, [Forged](forged.md)): Today card for the first week (26 Dec–1 Jan; dismiss with ✕, opening does not hide it), share cards, New Year challenge (4/8/12), and year branch on the `recap` email. Pure web code: Android, iOS and the web app get it together.

### "You asked, we built it" (item 6, 2026-11-12)

- **On What's new** (`/whats-new/`, `src/lib/whatsNew.ts`): an item lifters asked for carries `asked: true` and shows a violet "You asked for this" chip beside its kind. Only when someone really asked (in-app feedback, the contact form or the Inbox); never for our own ideas.
- **Telling the person:** the admin Inbox has a saved reply, **"You asked, we built it"** (`DEFAULT_REPLIES` in `src/lib/savedReplies.ts`), to send the person who asked when it ships: what shipped in one line, update the app, thanks, and a link to What's new. It's a reply from the Inbox, so it goes only to people who wrote to us. (Saved replies already edited in the panel keep their own list; add it there if it's missing.)
- **The habit:** when a promotion ships something someone asked for, add the What's new item with `asked: true` and reply to them. The page is English only for now, like the rest of What's new.

### Translated store listings (item 7, 2026-11-12)

Melvin: "Do the translations". The Play listing in Spanish, French, German, Italian and Japanese, with phone screenshots of the app and captions in each language, is in `docs/PLAY_LISTING_TRANSLATIONS.md`; Melvin pastes it into Play Console. Listing experiments (item 7) run after it, one at a time. Doing it showed the workout's big weight breaking between digits in Japanese and German (their `overflow-wrap: anywhere`); a stepper's number now never wraps. The experiments, the remaining languages and the App Store listing are in "Still for Melvin" below.

### Campus clubs (item 10, 2026-11-22)

The gym program is live, so a club leader earns Pro for running a real club. It is the same shape as coaches with active clients, not a promo code.

- **The deal** (`EARNED.clubMembers` in `src/server/earnedPro.ts`, 5): the lifter who started a club has Pro while that one club has 5 or more members, the leader included, who each finished a workout in the last 14 days (`EARNED.activeDays`, the same window as coaches). A workout counts the same way: at least 3 logged sets with reps or seconds (`EARNED.setsPerWorkout`). Any club they started counts, including a gym's official club. Joining someone else's club doesn't, and two clubs don't add together. Nothing is stored; `clubEarnsPro` is worked out on every access check. `via: "club"`, after referral months and a coach's free Pro, and before school and team Pro.
- **Where it shows:** the Pro screen says "Pro comes with your account while 5 or more members of a club you run are training." On a club the leader runs, Friends says Pro is free while 5 or more members each finish a workout in the last 14 days, and that their own workouts count.
- **Admin flag** `campusClubs` (on by default). Off: clubs work as before, nobody earns Pro this way, and the line is hidden.
- **Under 18:** a lifter under 18 can already start and run a club. Club chat and crew sessions stay adult-only ([Friends](friends.md)). There is no separate rule that bars them from leading, so the same line shows on a club they lead and the same rule gives them Pro. There is no extra reward pitch, push or email.

## Still for Melvin

Items 7 and 8, and the connected-app keys. The steps Melvin does are also on [Open items](open-items.md). Callback URLs and the key-by-key setup are in [Connected apps](connected-apps.md) "Keys Melvin creates".

### Store listing experiments (item 7)

One experiment at a time in Play Console, on the live listing:

1. App icon.
2. First screenshot.
3. Short description.

The listing in all nine other languages is in `docs/PLAY_LISTING_TRANSLATIONS.md` (paste those in, then experiment one language at a time); Portuguese (Brazil), Korean, Polish and Turkish were added on 2026-11-15. Each training season also gets Google Play events, at its start and for its finale week ([Play promotional content](play-promotions.md), 2026-11-27). The App Store listing and its experiments wait until iOS ships.

### Partner directories (item 8)

Free listings, after the Play listing is approved. [Connected apps](connected-apps.md) records the developer consoles for the keys, not a submission URL for these directories, so the names are the list:

- Garmin Connect IQ store
- Health Connect app list
- Apple Health app list
- Oura partner page
- Withings partner page
- AlternativeTo
- SaaSHub
- Product Hunt

### Connected keys

Melvin creates these and sets them in Vercel (Production and Preview). Oura is done (keys are in; app review and the written-consent ask are still open, and new apps stay capped at about 10 users). The others are not created yet. Full steps are in [Connected apps](connected-apps.md).

| Service | Where | Callback |
| --- | --- | --- |
| Strava | https://www.strava.com/settings/api | Authorization Callback Domain `www.getliftsmith.com` |
| WHOOP | https://developer-dashboard.whoop.com | `https://www.getliftsmith.com/api/connect/whoop/callback/` |
| Garmin Connect | https://developer.garmin.com/gc-developer-program/overview | Redirect `https://www.getliftsmith.com/api/connect/garmin/callback/`. Ping (not Push) for Dailies, Sleeps, HRV, Body Compositions, Activities and Deregistration, each to `https://www.getliftsmith.com/api/connect/garmin/push/` |
| Withings | https://developer.withings.com | `https://www.getliftsmith.com/api/connect/withings/callback/` |
| Polar | https://admin.polaraccesslink.com | `https://www.getliftsmith.com/api/connect/polar/callback/` |
| Concept2 | https://log.concept2.com/developers | `https://www.getliftsmith.com/api/connect/concept2/callback/` |

**Not doing:** Garmin's Training API (sending a planned workout to the watch) and posting finished lifts to Garmin Connect. [Connected apps](connected-apps.md) already leaves both out. They stay out unless Melvin reopens them. The Connect IQ watch app already shows the live workout.

## How we'll know (no public numbers)

- **Share of installs from people** (`invite`, `share`, `coach`, `creator`, `profile`, gym QR) against search and the store's own browse. Hevy-style growth means this share rises.
- **Invites per active lifter per month** and **invite to third workout**, the two halves of the friend loop.
- **Store rating and rating count**, weekly.
- **Clients per coach** and **lifters per claimed gym**.
- These stay on the admin panel; none are shared publicly ([Marketing and growth](marketing-and-growth.md)).
