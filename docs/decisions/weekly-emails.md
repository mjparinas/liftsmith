# Weekly tips emails (Melvin, 2026-11-15; built)

Part of the decision record. [AGENTS.md](../../AGENTS.md) has the rules that apply to every change and the list of topics. Record decisions about this topic here, in the same change as the code.

Melvin, 2026-11-15: "plan out a series of emails that we can send out on a weekly basis, that doesn't already duplicate the 8 days of getting started emails … should have enough content for 1 year … all emails should be relevant and full of content", then "there should be maybe a series of 'did you know' … features that users may not know about" and "if you find that we have more than enough content, add more to that list of 52".

**Status: built** (Melvin approved the content on 2026-11-15: "execute"). The code is `src/server/weekly/`: `list.ts` is the send order and each email's tier, audience and screen; `text/<lang>.ts` holds the words in all ten languages under the same ids; `send.ts` picks the next one and writes it; `reminders.ts` `schedule()` sends it from the daily job. The words that go out are the ones in `text/`; the list below is the approved plan they were written from, kept for the reasons behind each email.

**Keep it current** (rule in AGENTS.md, Email): when a brand-new feature a lifter would notice ships, append an email for it to the end of `WEEKLY` in `list.ts` with `fresh` set to the day it shipped, add its words to every `text/<lang>.ts`, take its screenshot (`ONLY=<id> node scripts/weekly-email-shots.mjs`), and add a short entry at the end of [The list](#the-list) below marked **New**. Or add a point to an existing email when it only extends one. `weekly.test.ts` fails when a language lacks an email, a line or a screenshot. New ones are sent before the rest of the queue (see "New features go first").

## Is there a year of it?

Yes, with room to spare. Without padding there are **59 emails every adult lifter can get** (52 feature emails and 7 "Did you know" round-ups), more than a year at one a week. On top of that there are **10 for people in a role** (coaches and trainers, physios, school coaches, gym owners and staff), sent only to them. That's 69 in all, and the list grows with every new feature.

Where content was thin it was merged rather than stretched: cycle-aware readiness sits in the readiness email, the smart scale lab in the weigh-ins email, Oura in the sleep and HRV part of readiness, and the 3D figure "shaped like me" with the recovery map and battery saver. Nothing here is a single switch dressed up as an email; single switches go in the "Did you know" round-ups (4 to 6 tips each) and in the "Did you know?" line at the foot of every email.

## How the series works

- **Name and switch:** "Weekly tips" (`weekly` in `messages.ts`), its own switch in Settings › Reminders › Email, **on by default** like Getting started tips, and covered by Email me (`messages.emailOff`) and the one-click unsubscribe like every email. Turning it off (or the account turning out to be under 18) cancels one already scheduled.
- **When it starts:** a week after the eighth Getting started email. With Getting started switched off, 15 days after the subscription began, as if it had run (`weeklyStart`). Nothing while Getting started is still going.
- **When each goes out:** 10:00 in the lifter's time zone, on **Tuesday** (Monday has the week email, Thursday the friends email, Sunday the recap). If Tuesday already has an email it moves to the next free weekday, up to Saturday. **One per calendar week** (Monday to Sunday), never on a day that already has an email, never in a week that already had three other emails in the seven days before it, and **none in a week with a trial-ending email**. Like the tour, it steps aside for any email planned later on its day (it's cancelled and goes on another day under the same key) and doesn't count toward the caps itself (`filler` in `reminders.ts`).
- **Never to under-18s,** like the tour and Pro offers: the series is promotional (it sells features and Pro). Teens still get every account and lifecycle email they get today.
- **Order and progress:** each subscription gets the first email in `WEEKLY` it hasn't had and that's meant for it. A lifter who joins in March starts at the top, not at whatever the calendar says. The kicker counts that person's own weekly tips ("Weekly tip · 12").
- **New features go first:** an email with `fresh` set goes before the rest of the queue (oldest first), so everyone already in the series gets it as their next one. Someone who joins later gets it first too, which is fine: it's the newest thing.
- **Who gets what** (`forAccount`, roles from `weeklyFacts` in `remindersDb.ts`): *Lifters*, everyone. *Coaches and trainers*: a coach account or anyone with a linked client (`coach_accounts`, `coach_links`), physios included. *Physios*: `coach_prefs.kind = 'physio'`. *School coaches*: an approved `school_coaches` row; they get the school email instead of the paid coaching ones. *Gym owners and staff*: an approved gym claim or a `gym_staff` row. Role emails sit in the list where they should land (C1 third, a gym email sixth, and so on), so they take the person's next weekly slot and their lifter emails move back a week. "Train with a coach, free" isn't sent to coaches, physios or school coaches. The coach plans email waits until the `coachPlans` flag is on. Accounts with no data for roles (no account linked) get the lifter emails only.
- **Pro and free:** each email is Free, Pro, Free + Pro (`both`) or Labs. Pro, Free + Pro and Labs emails end with a line for this reader, from the Pro state the phone already sends: a free lifter gets "This is part of Pro: $6.99 a month or $39.99 a year, with no ads, ever.", a Pro lifter "This is part of your Pro." and someone in a trial "This is part of the Pro trial you're on." Labs emails add that Labs are experiments. The coach plans email has no such line (it has its own prices). Free emails have none. Until billing is live the phones report everyone as Pro, so nobody sees a price. The button always goes to the email's own screen ("See what Pro adds" on the Pro email for anyone without Pro), because Pro features are never hidden and their Pro tag opens the paywall.
- **Look:** the branded template of Getting started (`brandedMail`), with a kicker, the title, one opening line, **three to five points** as a list, the Pro or Labs line, a **"Did you know?"** line with one lesser-known setting, the button, then the real screen in the reader's language. Ten languages, Canadian English. The same layout's light variant (`prefers-color-scheme`, [Reminders and lifecycle messages](reminders-and-lifecycle-messages.md) "How the emails look") applies here too; the embedded screenshot stays as drawn.
- **Screenshots:** `scripts/weekly-email-shots.mjs` trains a demo lifter for two and a half weeks in the static build (like the Play capture), then opens each email's screen in each language and saves `public/email/<lang>/w/<id>.jpg`, 600 px wide. Screens several emails share scroll to the part each one is about (`SCROLL` in the script). The weekly test fails when a picture is missing. Emails about screens that need a signed-in account (coaching, physio, school teams, Friends, invites), the gym owners' emails and the public gym pages email (the website's page, not the app) and the coach plans email go without a picture (`shot: false` in `list.ts`), because the demo lifter has no account and a sign-in screen says nothing about the feature; the desktop email is taken at desktop size, 900 px wide, and the gym finder email taps Add gym first to show its finder (`TAP` in the script).
- **Words:** no other app is ever named (the import email says "most popular lifting apps"; the test checks every language against the comparison pages' list of names), and programs keep our own names (the four-week training-max program is "Training max waves", never its trademarked name). No promises the app doesn't keep.
- **Not data-driven:** the server has no yearly totals, so W51 (the anniversary) explains the anniversary card rather than quoting numbers, and W52 is about how to keep up with what's new rather than listing it. Nothing new is sent to the server for this series.

## The list

Each entry: week, title, tier, audience, the screenshot, a two-line summary, the points, and the "Did you know?" line.

### W1 · Set up your gym the way it really is
Free · Lifters · Screen: Settings › Gyms and equipment, a gym's plates and dumbbells cards
Every weight the plan picks is one you can load, but only if the app knows your gear. Five minutes here makes every workout fit your gym exactly.
- Bars, plates, dumbbells and kettlebells as they really are, including fixed-weight dumbbells and odd plates.
- Machines and their settings, so seat heights and pins are remembered.
- More than one gym? Set up each one, and on the phones the app picks the right gym when you arrive.
- Share a gym's setup as a link, so a training partner starts with the same gear.
Did you know? Smart plate memory (Settings › Workout) shows only the plates to add or take off between sets.

### W2 · Bring your whole training history with you
Free · Lifters · Screen: Settings › Your data › Import, with an import finished
Years of lifting in another app don't have to stay there. Your history, routines and body stats come across from an export file.
- Works with the export file from most popular lifting apps, cardio included.
- Workouts you repeated by name become routines you can start today.
- Body weight, body fat and tape measurements come across too.
- Your bests, estimated maxes and the plan's starting weights use the imported history straight away.
Did you know? Settings › Your data can export every working set as a spreadsheet whenever you like.

### W3 · Teach the plan what you like
Free · Lifters · Screen: an exercise's sheet with the star and Swap
The adaptive plan learns from you. Star what you love, swap what you don't, and it adjusts which exercises it picks.
- A star makes an exercise come up far more often when it suits the day.
- A swap lowers how often that exercise is picked, fading over a few months.
- "Not available here" keeps it out at this gym only, without counting against it.
- Settings › Workout › Plan details › Picked less often lets you bring one back.
Did you know? Your favourites list is in the same place, with a button to add one by muscle.

### W4 · Today's call: push, as planned or go easy
Free + Pro · Lifters · Screen: Today, the call card with its reason
Some days you're ready for more. Today's call reads your recovery and recent sets and says how hard to go, and why.
- Built from recovery, missed reps and how hard your last sets felt; tap to override it any time.
- Tell it you're sore, tired or unwell and the workout eases off.
- Optional cycle logging lets the call take your cycle into account.
- Pro: sleep, HRV, resting heart rate and breathing rate from your phone's health app or Oura move the call up or down.
Did you know? The effort scale can be RIR or RPE (Settings › Workout › Plan details). The plan works the same either way.

### W5 · Short on time? The workout fits
Free + Pro · Lifters · Screen: Today, the length slider with the split bar
Thirty minutes still counts. Drag the length and the plan keeps what matters most.
- The slider sets the whole workout; warm-up, cardio and cool-down take their minutes out of the lifting.
- "Short on time" mid-workout trims what's left without losing the main lifts.
- Your calendar can shorten a workout to fit before your next meeting.
- Pro: bench or rack taken? The plan works around it on the spot.
Did you know? The default workout length can be "Last used", so the slider stays where you left it.

### W6 · How adaptive workouts work
Free + Pro · Lifters · Screen: Today, an adaptive workout with reasons on each exercise
No two days are the same, and they shouldn't be. Here's what goes into each workout the app builds.
- Equipment first, then injuries, recovery and what's left of your weekly sets per muscle.
- Weights and reps come from your last workouts, rounded to what you can load.
- Exercise variety (Settings › Training) sets how often exercises change.
- Free gets one adaptive workout a week beside your program; Pro plans every day.
- Chest days take turns between flat bench and incline when your gym has both, and incline counts as chest work so shoulder work comes from a shoulder lift.
Did you know? Muscle priorities (Plan details) give a muscle more weekly sets until you turn it off.

### W7 · Lifting is better with friends
Free · Lifters · Screen: Friends, the feed with likes and comments
Follow the people you train with and see their workouts as they happen.
- Likes, comments, replies and @mentions on every workout.
- Choose who sees each workout: everyone who follows you, or just you.
- Find friends by name or handle, or send your invite link.
- Optional: you never have to post anything.
Did you know? A friend's workout can be copied as a remix link and done yourself.

### W8 · The classic programs, built in
Free · Lifters · Screen: Programs, the list with Classic 5×5 open
Prefer a proven program to an adaptive one? The classics are free, and they fit your gym.
- Classic 5×5, novice 3×5, 5×5 plus arms and ramping 5×5.
- Weights go up by themselves when you hit your reps, and back off when you stall.
- Plates, warm-ups and the rest timer work exactly as in adaptive workouts.
- Switch program any time in Settings › Training; your history stays.
Did you know? If your gym lacks something a program needs, the app puts in a stand-in and says what it replaced.

### W9 · Warm up and cool down without thinking about it
Free · Lifters · Screen: the workout with warm-up sets shown, or the stretch part
Warming up well means heavier, safer working sets. The app plans it for you.
- Ramp-up sets worked out for each heavy lift.
- 61 stretches with 3D demos: a warm-up before, a cool-down after, or a stretch routine any day.
- A workout can run warm-up, lifting and cool-down in order, with Skip between them.
- Stretch days of 10 minutes or more keep your streak.
Did you know? Tools › Warm-up gives the warm-up sets for any weight, for lifts outside the app's plan.

### W10 · Your phone's health app, connected
Free · Lifters · Screen: Body › Health with readings from Health Connect or Apple Health
Health Connect on Android and Apple Health on iPhone link Liftsmith to the rest of your fitness, both ways.
- Weigh-ins and body fat from any scale that writes to your health app come in by themselves.
- Sleep, HRV, resting heart rate, steps and VO₂ max show on Body › Health.
- Every finished workout is saved back as a strength workout with calories and heart rate.
- Free, and it can be switched off at any time from the phone's own settings.
Did you know? On iPhone, sex, age and height can come from Apple Health, so you never type them.

### W11 · 1,000 exercises, each with a 3D demo
Free · Lifters · Screen: the exercise library with muscle chips, and a How to sheet
Not sure how to do it? Every exercise shows you.
- A 3D figure doing the movement with its own gear, with setup steps and cues.
- Search, muscle chips and a "this gym" filter.
- One-side exercises say so, and dumbbell weights are per hand.
- Strength, bodyweight, machines, bands, kettlebells and cardio.
Did you know? Five quick taps on any 3D figure starts something fun.

### W12 · Calculators for lifters
Free · Lifters · Screen: Tools, with the one-rep max calculator open
The maths of lifting, done for you, and filled in from what the app already knows.
- One-rep max from any set, and the weights for other rep counts.
- Plate calculator for your gym's own plates, with the nearest loads when it can't be exact.
- Warm-up calculator for any working weight.
- Strength level: how your lifts compare for your weight and age.
Did you know? Tools is under Progress and in Settings; both go to the same place.

### W13 · Training blocks and deloads
Pro · Lifters · Screen: Today with the block week shown, and the deload glossary
Progress comes in waves. Blocks plan the hard weeks and the lighter one that lets you keep going.
- Four-week blocks with a reps-in-reserve target that rises week by week.
- A lighter deload week before you burn out.
- When fatigue builds, a coach's note offers a deload in one tap.
- Change the number of build weeks, or start a new block today.
Did you know? "Start a new block today" is in Settings › Training › Training block.

### W14 · Training now, cheers and check-ins
Free · Lifters · Screen: Friends showing who's training now with a cheer
A little push from a friend goes a long way.
- See who's training right now.
- Send a cheer; it floats up their workout screen.
- Check in at the gym with one tap on Today, so the friends you pick know you're there.
- Notifications are yours to switch on and off.
Did you know? Ghost mode (Settings › Workout) lets you race your last session of each exercise.

### W15 · Train around an injury
Free · Lifters · Screen: Injuries, with a sore spot and its pain trend
Something hurts? Keep training without making it worse.
- Tell it what hurts and the plan leaves out what would aggravate it.
- Risky lifts get a warning before you start them.
- A 0 to 10 pain rating, tracked over time, so you can see it easing.
- Working with a physio? Their rehab can run beside your lifting.
Did you know? A sore spot can be marked healed, and the plan brings those exercises back gradually.

### W16 · Weigh-ins, body fat, tape and photos
Free + Labs · Lifters · Screen: Body and photos with the weigh-in and body fat boxes
Your body changes, not just your lifts. Track it with a few taps.
- Weight and body fat with − and + (no typing), or straight from your scale through your phone's health app.
- Nine tape measurement sites in centimetres or inches.
- Progress photos line up with your last one, and any two dates compare as a slider or side by side. They stay on your phone. (Point updated 2026-11-15 with the compare upgrade, [Progress photos](progress-photos.md).)
- Labs (Pro): a Bluetooth smart scale fills in the weigh-in for you to check.
Did you know? A shrinking or growing waist becomes a coach's note when you don't log body fat.

### W17 · Find a gym near you
Free · Lifters · Screen: the gym finder map with the list beneath
Travelling, moving or shopping for a gym? The finder shows what's near.
- Gyms on a map, official ones first, each with its own page.
- Equipment, hours, map and how many lifters train there.
- Add a gym that's missing.
- Add one to your gyms and the plan fits its equipment.
Did you know? Your home gym can show on your Friends profile.

### W18 · Heart rate on every set
Free · Lifters · Screen: the workout with live heart rate, and the rest screen
See how hard you're working and how well you're recovering between sets.
- Any Bluetooth heart rate strap, or your watch.
- Heart rate on the workout, the rest timer and the lock screen.
- Saved with the workout to your phone's health app.
- Tools › Heart rate zones works out your zones.
Did you know? Labs (Pro) has a rest timer that ends rest early once your heart rate is back down.

### W19 · The plateau detective
Pro · Lifters · Screen: a plateau detective coach's note with its fix
A lift that won't move has a reason. The plateau detective finds it.
- Gives the likely cause from your own sets.
- A one-tap three-week fix.
- Says the fix is running, then whether it worked.
- Several lifts stalling at once? That's fatigue, so it offers a deload instead.
Did you know? A coach's note you've read can be hidden with "Got it" until something changes.

### W20 · Build your own routines and share them
Free · Lifters · Screen: the routine builder
Got a routine you love? Build it once, share it with anyone.
- Build from the exercise browser, with no limit on routines.
- Share as a link; anyone can open it, in the app or on the web.
- Routines can carry their own warm-up and cool-down.
- Weights still come from your own history.
Did you know? On a computer, the routine builder opens wide, with rows you can drag.

### W21 · Your workout on your wrist
Free · Lifters · Screen: Play listing watch shot (Wear OS), or the rest countdown on a watch
Leave the phone in your bag. The watch runs the workout.
- Wear OS and Apple Watch apps: the set or the rest countdown.
- Heart rate from the watch's own sensor.
- Log set and +30 s from your wrist, and a buzz when rest ends.
- A Garmin watch app is coming soon.
Did you know? A gentle buzz 10 seconds before rest ends can be switched on or off in Settings › Workout.

### W22 · Challenges, clubs and leaderboards
Free · Lifters · Screen: Friends › Challenges with a weekly board
Some friendly competition keeps you showing up.
- Challenge a friend to a week of workouts or sets.
- Join a club or a gym's crew with a weekly board.
- A monthly challenge with everyone.
- Leagues match you with lifters at your level, so it stays fair.
Did you know? Streaks count weeks, and streak freezes save a week you couldn't make.

### W23 · Labs: let the camera count your reps
Labs (Pro) · Lifters · Screen: camera rep counting with the skeleton drawn
Experiments that might become features. First up: counting reps without touching the phone.
- Prop your phone up and the camera counts your reps.
- Hands-free sets: the set logs itself a few seconds after your last rep.
- Nothing leaves your phone.
- Labs are experiments: switch them on in Settings › Labs and tell us how it went.
Did you know? Settings › Send feedback goes straight to the team, with what we need to fix a bug.

### W24 · Calculators for food and body
Free · Lifters · Screen: Tools › TDEE with the result
Eating for your goal starts with your numbers.
- TDEE: your daily calories from your weight, stats and real training days.
- Macros: protein, carbs and fat for your goal.
- Body fat and FFMI from measurements.
- Interval timer for conditioning work.
Did you know? Your activity level in TDEE comes from your actual training, not a guess.

### W25 · Coach's notes from your food app
Free · Lifters (phones) · Screen: Body, the Food card with the week against targets
No food logging in Liftsmith, and you don't need it: your food app already has the numbers.
- Calories, protein, carbs and fat reach us through your phone's health app.
- Notes like "protein short three days running", against targets for your goal.
- Two weeks of food and weigh-ins measure your real maintenance calories.
- Protein-only logging counts.
Did you know? The same targets drive Tools › Macros, so the numbers always agree.

### W26 · Halfway through the year: what Pro adds
Pro · Lifters · Screen: the Pro page
Pro is for lifters who want the app to coach them every day. Here's everything it adds, and what stays free.
- Daily adaptive plans and splits, blocks, the recovery map and advanced stats.
- Health signals moving the call, the plateau detective and the goal planner.
- Labs, cloud connections and coaching up to 3 clients.
- Free keeps the logger, every program, Health Connect and Apple Health, coach's notes and reasons. $6.99 a month or $39.99 a year, no ads, ever.
Did you know? Invite a friend and you both get a month of Pro once they've finished three workouts.

### W27 · Your history, fixed and reused
Free · Lifters · Screen: Progress › workout calendar and a workout's edit sheet
History isn't just a record. Fix it, add to it and do it again.
- A month calendar of past workouts, each day named.
- Edit a set, add a note or name a workout.
- Forgot your phone? Log a past workout and it counts.
- "Do it again" repeats any workout with today's weights.
Did you know? Every exercise has its own page with its full history, from the library or History.

### W28 · Cardio, inside the workout
Free + Labs · Lifters · Screen: a cardio part with the machine chosen
Lifting and cardio in one session, without juggling apps.
- Cardio can follow the lifting, with the machine and minutes picked by tap.
- Time and distance for cardio sets; a set timer for timed work.
- A cardio and stretching day: switch the lifting off.
- Labs (Pro): Bluetooth bikes, rowers and treadmills fill in time, distance and power.
Did you know? Holds, carries and hangs get a set timer that runs on the lock screen and your watch.

### W29 · More programs: waves, tiers and bodyweight skills
Free · Lifters · Screen: Programs with Training max waves open
Past the beginner programs, there's more built in.
- Training max waves: the classic four-week wave with a top set.
- Tiered progression: heavy, medium and light work for each lift.
- Bodyweight skills: ladders from first push-up to harder moves.
- Dumbbell full body for home gyms.
Did you know? A program's weights come from your history, so switching doesn't restart you from the bar.

### W30 · What gym pages tell you
Free · Lifters · Screen: a gym page with amenities, prices and announcements
Before you go, know what's there.
- Amenities: showers, parking, 24/7 access, a women's area and more.
- Day pass, week pass and membership prices.
- Announcements from the gym: holiday hours, new equipment.
- Report broken equipment and everyone's plan works around it until it's fixed.
Did you know? Members of an official gym's club get a notification when the gym posts news.

### W31 · Stats that tell you what to do
Free + Pro · Lifters · Screen: an exercise's stats page
Numbers only matter if they change what you do next.
- Every exercise: sets, total lifted, estimated max.
- How you compare with trained lifters of your weight, age and sex.
- Pro: charts from a week to a year, weekly sets per muscle against target, one-rep max trends.
- Strength standards built from real lifters on the website, only from those who opt in.
Did you know? "Count my lifts" in Settings › Your data decides whether your lifts help build those standards.

### W32 · Labs: the camera as a coach
Labs (Pro) · Lifters · Screen: bar path replay with the path drawn
Once camera rep counting is on, it can do more.
- Bar speed: how fast the bar moves, and when it's slowed enough to stop.
- Form check: squats above parallel, cut-short reps, leaning to one side.
- Bar path replay: a rep with the bar's path drawn and one cue.
- Today's max from warm-ups: a nudge to your first working weight.
Did you know? Labs that need another lab only show once that one is on.

### W33 · Your health twin and fitness age
Free · Lifters · Screen: Body › Health with fitness age and fitness tests
Strength is one part of fitness. Here's the rest.
- Sleep, HRV, resting heart rate, steps and breathing rate in one place, with trends.
- A fitness age from your VO₂ max.
- Fitness tests: dead hang, one-leg stand and 30-second chair stand, with a timer and typical range.
- What helps, and a goal for each.
Did you know? Each test explains what it measures with the "i" next to it.

### W34 · Liftsmith outside the app
Free · Lifters (phones, and calendar on web) · Screen: the home-screen widget
Start faster, without opening anything.
- Home-screen widget: today's call, weekly goal, a coach's note, Start or Log set.
- Quick Settings tile on Android; Control Center and Siri on iPhone.
- Training days in your calendar.
- Gentle reminders on training days.
Did you know? Notifications from the rest timer have Log set and +30 s buttons that work with the app closed.

### W35 · Invite friends, both get Pro
Free · Lifters · Screen: Friends › People › Your invites
Training together beats training alone, and it earns you both Pro.
- One invite link: from Friends, the end of a workout or any share card.
- A friend who joins follows you back.
- After their third workout, you both get a month of Pro.
- Your invites shows how close each friend is.
Did you know? Share cards have an "Add my invite link" switch.

### W36 · Adaptive splits
Pro · Lifters · Screen: Today on a push day of push/pull/legs
Like a split? Keep it, and still let the plan adapt.
- Push, pull, legs or upper and lower.
- Each day still adjusts to recovery and weekly sets.
- Exercises vary within the split.
- Switch in Settings › Training.
Did you know? Days a week and training days live in Settings › Training › Schedule.

### W37 · Drop sets, rest-pause and more
Free · Lifters · Screen: the set type sheet during rest
For the days you want to push past the planned sets.
- Add a drop set or rest-pause set between sets.
- Rest, reps and sets can be set for one exercise only.
- Timed holds get a timer.
- Per-hand dumbbells and each-side moves are shown clearly.
Did you know? "Rest, reps and sets for one exercise" is in Settings › Workout › Plan details.

### W38 · Train with a coach, free
Free · Lifters (not sent to coaches) · Screen: the client's coach page
Working with a coach or personal trainer? Being their client in Liftsmith costs nothing.
- Your coach assigns routines; you do them with the app's logging.
- Message them in one tap, answer check-ins, book sessions.
- You choose what they see: each kind of data has its own switch.
- Find coaches at your gym on its page and in the trainer directory.
Did you know? Photos and gyms never go to a coach.

### W39 · Labs: log sets without touching the screen
Labs (Pro) · Lifters · Screen: the workout with voice logging listening
Chalky hands, gloves, a phone across the room. Log anyway.
- Voice: say "100 for 8" or "too easy", recognized on your phone.
- Volume button on the phone or earbuds logs the set.
- Watch rep counting from your wrist, or phone motion counting.
- Tempo coach counts each rep's lowering, hold and lift.
Did you know? No audio ever leaves your phone for voice logging.

### W40 · Make rest count
Free · Lifters · Screen: the rest screen with box breathing
Rest is part of the workout. Use it well.
- Box breathing on the rest screen, with presets or your own pattern.
- Voice coach speaks up, so you don't watch the phone.
- Music controls on Today and during the workout.
- Ghost mode: your last session's sets on the rest timer.
Did you know? The plate math game can fill the rest screen instead (Settings › Workout › Between sets).

### W41 · The goal planner
Pro · Lifters · Screen: the goal planner with a date and path
Want a 100 kg bench? Know when, and how.
- Pick a lift and a target.
- A realistic date from your own progress.
- The path there, step by step.
- Tracks you as you go.
Did you know? A lift up 5% in six weeks becomes a "what's working" coach's note.

### W42 · Your profile, your rules
Free · Lifters · Screen: a public profile page
Show off what you want, keep the rest private.
- A public page with your best lifts and workouts, optional.
- A tagline and your home gym from the gym finder.
- Block, mute and report in one tap; every report is reviewed.
- Choose who sees each workout.
Did you know? Under-18s never have public pages.

### W43 · Labs: connected gear
Labs (Pro) · Lifters · Screen: the Sonos card on the workout screen
Gadgets in the gym, working together.
- Sonos: play, pause and skip; one volume for sets, another for rest.
- Bluetooth gym machines fill in cardio sets.
- Bluetooth smart scale fills in a weigh-in.
- Heart-rate rest timer ends rest once you're recovered.
Did you know? A lab marked phones-only shows only in the Android and iPhone apps.

### W44 · Celebrate the work
Free · Lifters · Screen: the monthly recap card
Lifting is hard. Mark the wins.
- A monthly recap, ready to share.
- Your lifting anniversary: day one beside today.
- Share cards for workouts, bests and milestones.
- A new best flashes gold and can be shared from the rest screen.
Did you know? Share links show a preview card in messages and social apps.

### W45 · Make it yours
Free · Lifters · Screen: Settings › Look and feel with the theme locker
Your app, your look.
- Dark, light or match your phone.
- Earned themes and accents from your achievements.
- On the phones, an app icon in your theme's colours.
- Pick a skin for the 3D lifter — Classic cyan, Hybrid flesh, and eleven more unlocked by badges.
- Ten languages, separate from your phone's if you like.
Did you know? The daily quote on Today can be switched off.

### W46 · Comfortable for everyone
Free · Lifters · Screen: Settings › Accessibility
Every lifter should be able to use it easily.
- Text up to 150%, or match your phone.
- Colour-blind safe colours and more contrast.
- One-handed controls under your thumb.
- Big numbers mid-set, easy to read at arm's length.
Did you know? Lean mode cuts motion and confetti in one switch.

### W47 · Liftsmith on your computer
Free · Lifters · Screen: the web app's desktop layout
Plan, review and build on a big screen.
- A sidebar, wide pages and dialogs on the web app.
- Keyboard shortcuts during a workout (L logs the set).
- A wide routine builder with drag-and-drop.
- Everything syncs with your phone.
Did you know? Log a past workout from the web, then see it on your phone.

### W48 · Your data, your control
Free · Lifters · Screen: Settings › Your data and privacy
Where your data lives and what you can do with it.
- Works offline; syncs in the background.
- Backup files and spreadsheet export any time.
- Switches for usage stats and strength standards.
- Erase this device, or sign out to wipe it.
Did you know? Your phone's cloud backup never copies Liftsmith's data; your account and backup files do.

### W49 · Your body in 3D
Free + Pro · Lifters · Screen: the 3D figure shaped like the lifter, beside the recovery map
The figures in the app can look like you.
- Shape the figure like me: from your height, weight, body fat and measurements.
- Says what's missing, with a button to add it.
- Pro: the recovery map glows on that figure.
- Battery saver for older phones and longer battery.
Did you know? Battery saver draws the figures at a lower resolution and frame rate.

### W50 · Training on the road
Free · Lifters · Screen: Today at a small hotel gym with a dumbbell-only plan
Travel, holidays and visiting family don't have to break your streak.
- Add the hotel or a visitor's gym from the gym finder, or set up a tiny gym in a minute (a pair of dumbbells is enough).
- On the phones the right gym is picked when you arrive, and the plan fits what's there.
- No gym at all? Bodyweight skills and the dumbbell full body program travel well, and a 20-minute workout still counts.
- Streak freezes cover the week you really can't train.
Did you know? Short stretch days of 10 minutes or more keep your streak too.

### W51 · Your lifting anniversary
Free · Lifters · Screen: Progress
Every year on the day of your first workout, the app looks back with you.
- Today puts day one beside today: workouts, sets and total lifted.
- It names the lift that has grown most.
- It comes with a card to share.
- It stays for a week, so you won't miss it.
Did you know? Seven quick taps on the logo at the foot of Settings shows your lifetime total in elephants.

### W52 · What's new in Liftsmith
Free · Lifters · Screen: Today
The app keeps changing. Here's how to keep up, and how to steer it.
- The Features page on the website lists every feature, with the newest at the top.
- Each new feature gets its own tip email, so you hear about it once, here.
- Labs is where new ideas land first.
- Send feedback from Settings to tell us what to build next.
Did you know? Updates arrive by themselves; the app tells you when one is ready.

## Did you know round-ups

Melvin, 2026-11-15: "a series of 'did you know' … features that users may not know about, like that toggle to reduce the resolution of the 3D models for phones that are slow or to save battery life". One switch alone is too thin for an email, so each round-up gathers four to six lesser-known settings around one theme, each with where to find it and when it helps. They go in the lifter list as weeks 53 to 59 in this plan; at build time they're spread through the year, one after every seven feature emails, so the list reads W1–W7, D1, W8–W14, D2, and so on. Each one's screenshot is the settings page it points to, with the switches visible.

### D1 · Did you know: the workout screen
Free · Lifters · Screen: Settings › Workout
Small switches that change how a workout feels.
- **Keep the screen on** during a workout, so you don't unlock between sets.
- **Start rest yourself:** turn off the automatic rest timer if you like to start it when you sit down.
- **Smart plate memory:** between sets, only the plates to add or take off.
- **Ghost mode:** race your last session of each exercise, its weights, reps and rests on the rest timer.
- **Buzz 10 seconds before rest ends,** on the phone and the watch.
- **No Log set during rest:** Skip rest, then log the next set.

### D2 · Did you know: tune the plan
Free · Lifters · Screen: Settings › Workout › Plan details
The plan has sensible defaults, and every one of them can be yours.
- **Rest between sets,** separately for big lifts and smaller ones.
- **Rep ranges and sets per exercise,** or just for one exercise.
- **Effort scale:** reps in reserve or RPE 1 to 10; the plan works the same either way.
- **Week starts on** Sunday or Monday, for streaks, quests, recaps and weekly stats.
- **Default workout length,** or keep the slider where you last left it.

### D3 · Did you know: save battery on any phone
Free · Lifters · Screen: Settings › Look and feel with Battery saver for 3D figures
An older phone or a long day away from a charger? A few switches help.
- **Battery saver for 3D figures:** the exercise demos and recovery map draw at a lower resolution and frame rate.
- **Lean mode:** no motion, bursts or confetti.
- **Nothing runs in the background** when you're not training, so the app costs nothing between workouts.
- **Works offline,** so no signal in the basement doesn't drain the battery hunting for one.
- **Sounds and Vibration** each have their own switch.

### D4 · Did you know: make it read your way
Free · Lifters · Screen: Settings › Look and feel › Language and Body and units
Little things that make the app feel like yours.
- **Language** can differ from your phone's: six to choose from.
- **Units:** kilograms or pounds, and each gym can use its own for its plates.
- **Daily quote on Today** can be switched off.
- **Run setup again** from Settings if your goal, experience or gym has changed.
- **Exercise variety:** how often the plan changes exercises.

### D5 · Did you know: privacy switches
Free · Lifters · Screen: Settings › Your data and privacy
You decide what leaves your phone.
- **Usage stats:** anonymous app usage, one switch.
- **Count my lifts:** whether your lifts help build the public strength standards (never your own numbers).
- **Who sees each workout** on Friends, set per workout.
- **Coaches see only what you switch on,** kind by kind.
- **Erase this device** or sign out to wipe it; progress photos never leave your phone.

### D6 · Did you know: hidden fun
Free · Lifters · Screen: a 3D figure mid-dance
Not everything has to be serious.
- **Five quick taps** on any 3D figure.
- **Seven quick taps** on the logo at the foot of Settings shows your lifetime total in other units.
- A couple of **weights with a joke** attached, for you to find.
- **Earned themes, accents and app icons** in the Awards locker.

### D7 · Did you know: getting help
Free · Lifters · Screen: Settings › Help
When something's unclear or broken, help is one tap away.
- **The "i" next to any training term** explains it in plain words.
- **Why?** under a target shows the rule that set it.
- **Send feedback or report a bug** from Settings; it reaches the team with what's needed to fix it.
- **The Features page** on the website lists everything the app does and what's new.
- **Search settings** (added 2026-11-19): type a word into the box at the top of Settings and it takes you straight to that setting.

## Role emails

Sent only to people in that role, in their weekly slot (see "Who gets what"). Each one is as full as a lifter email.

### C1 · Coach your clients in Liftsmith
Pro · Coaches and trainers · Screen: Coaching › Clients
Your clients already lift with the app. Now you can see their training and plan it.
- Link clients with an invite link; they choose what you see.
- See every workout, best and missed session, on the phone or a wide screen.
- Assign routines and programs; their weights still come from their own history.
- Pro covers up to 3 clients, and being a client is always free.
Did you know? Say whether you're a personal trainer or a coach, and clients see the right word for you.

### C2 · Chat, alerts and check-ins
Pro · Coaches and trainers · Screen: Coaching › Messages
Stay close to every client without another app.
- Message each client, with their training beside the chat.
- A notification when a client trains, or goes quiet for a week.
- Weekly check-ins, an intake questionnaire or your own form; a low score or a late answer goes to the top.
- Weigh-ins, measurements and a figure shaped like them, when they share body data.
Did you know? Clients can change what they share at any time, and you'll see it.

### C3 · Booking and getting paid
Pro · Coaches and trainers · Screen: Coaching › Schedule month calendar
Run the business side where the training already is.
- Open the times you're free, once or every week; clients book in the app.
- A session in the next day shows on their Today and goes into their calendar in one tap.
- Connect your own Stripe account and set a price per session or per month; the money goes straight to you.
- Liftsmith takes nothing from what clients pay you; a failed payment shows on their report.
Did you know? You can book a client in yourself from the calendar.

### C4 · Nutrition targets for clients
Pro · Coaches and trainers · Screen: a client's nutrition targets
Set the numbers once; the app checks them every day.
- Daily calories, protein, carbs and fat for each client, with a rest-day number if you like.
- Filled in from the client's own stats in one tap.
- Their coach's notes check their food week against your targets.
- See how they're eating when they share it from their food app.
Did you know? The app never asks clients to log food; it reads what their food app already has.

### C5 · Get found by new clients
Pro · Coaches and trainers · Screen: a city's trainer directory page
New clients are already looking at your gym's page.
- List yourself at the gyms where you train clients, with a line about you.
- You show on that gym's page and in the trainer directory for its city on the website.
- A button for new clients to start training with you.
- On an official gym, the owner approves trainers first; only adults are listed.
Did you know? Your directory listing is a public page people can find by searching.

### C6 · Coach plans for a growing client list
Pro · Coaches and trainers (once coach plans are live) · Screen: the coach plans on the pricing page
More clients shouldn't mean fewer tools.
- Pro covers up to 3 clients.
- Coach: 25 clients, $19.99 a month or $199.99 a year.
- Coach Plus: no set limit, $39.99 a month or $399.99 a year.
- Every coaching tool on every plan, clients free, and no cut of client payments.
Sent only once the `coachPlans` flag is on.

### P1 · Rehab that actually gets done
Pro · Physios and rehab clinicians · Screen: assigning a rehab program
Home exercises work when they're done. Liftsmith puts yours on your client's Today.
- Assign gentle rehab programs with the times a week you want.
- Clients save them in one tap; a reminder comes on the days they're due, and they can run beside lifting.
- See how often each client keeps to it.
- Shared pain ratings and injuries, exercise by exercise, with a notification when pain runs high.
Did you know? Clients are asked about pain only for the injury your program is for.

### S1 · Free Pro for your school team
Free · Verified high school coaches · Screen: School teams with the team board
Pro is free for high school coaches and their athletes aged 13 to 18.
- Confirm a school email address to unlock it.
- Invite athletes; each gets Pro free while on the team.
- A weekly team board.
- Teen-safe defaults: body fat and public profiles stay off for under-18s, and they get no promotional email.
Did you know? You can coach the team with the same tools as any coach, at no cost.

### G1 · Make your gym page work for you
Free · Gym owners · Screen: a claimed gym's page in edit mode
Lifters are already finding your gym in the app. Make the page yours.
- Add your logo, photos, hours and equipment.
- Amenities and prices: day pass, week pass, membership.
- Post announcements; members of your club get a notification.
- Print the poster and see how many lifters scanned it and added your gym.
Did you know? Equipment problem reports come to you with a Fixed button, and plans work around the broken machine until then.

### G2 · Staff, starter programs and your club
Free · Gym owners and staff · Screen: the gym's staff and starter program settings
Share the work and give new members a head start.
- Invite managers and front-desk staff with a one-time link; each uses their own account.
- Suggest one starter program to new members; they save it in one tap with their own weights.
- Run a club with a weekly leaderboard.
- Approve trainers who list themselves at your gym.
Did you know? Your gym's page is on the website too, so people searching for gyms nearby can find it.

### C7 · Your client chat, now a messenger (**New**, 2026-11-15)
Pro · Coaches and trainers · No screenshot (coaching needs an account)
On a computer, every chat now lives in a dock at the bottom right, so clients are one click away on any page.
- Up to two chat windows beside the list, each folding down to its name.
- A sound and a count in the browser tab when a client writes.
- Set a status: with a client, training, away, do not disturb, on vacation or appear offline; online shows by itself.
- See when a client is typing and when they've seen your message, and send emoji and gym stickers.
Did you know? On Do not disturb or on vacation, chat notifications to you wait until you're back.

### C8 · Reviews from your clients (**New**, 2026-11-15)
Pro · Coaches, trainers and physios · No screen (it needs a coach's account) · `fresh`, so it goes next to coaches already in the series
Clients who've trained with you can now rate you, and new clients can see it.
- A client can leave stars and a short review after four weeks or two sessions with you.
- Your rating shows on your invite and in the trainer directory once you have three reviews.
- Next to it: how many of your clients trained in the last two weeks.
- Reply once to each review from Coaching › Setup, and report one that breaks the rules.
Did you know? Only adults can leave reviews, and nothing shows until three reviews. ([Coach reviews](coach-reviews.md))
### W60 · Two new home-screen widgets (**New**, 2026-11-15)
Free · Lifters · Screen: Body › Muscles, the recovery map the Recovery widget sums up
Beside the Today widget, two more answer a question at a glance: am I on track this week, and what's ready to train?
- This week: the days you trained, the ones planned, your streak and how many more days keep it going.
- Recovery: which body areas are ready to train, and when the rest will be.
- Recovery updates itself as muscles recover, even with the app closed, without draining the battery.
- Each has Start, so today's workout is one tap away.
Did you know? Tap the Recovery widget to open the recovery map in the app.

### C9 · Share and sell your programs (**New**, 2026-11-15)

Turn the programs you hand out again and again into something anyone can follow, free or for a price.
- Under Coaching › Programs, pick up to seven of your routines as its days, then add a name, a level, a goal and how many weeks.
- Leave the price empty for a free program, or set one once payments with Stripe are on.
- Paid programs are bought on the website, and the money goes to your Stripe account.
- Share its link anywhere. People who have it keep it, even after you take it off the list.
Did you know? There are no weights in a program: each lifter's own progression picks them, so one program fits beginners and veterans alike.

### W61 · Take a screenshot, get a card worth sharing (**New**, 2026-11-16)
Free · Lifters · Screen: Progress · `fresh`, so it goes next to everyone already in the series
Screenshot Liftsmith and a sheet of training cards slides up, ready to share with your invite link on them.
- Pick your last month, three months, six months, year or all time.
- Swipe through totals, where your sets went and your best lifts.
- Tap the eye to hide every weight.
- Not today? Swipe it away, or turn it off in Settings › Your data and privacy.
- No screenshot needed: Share my training on Progress opens the same cards.
Did you know? Every link you share, from routines to gyms, now carries your invite, in a link that says invite. ([Sharing](sharing.md))

### W62 · Common mistakes, and the fix (**New**, 2026-11-16)
Free · Lifters · Screen: the back squat's exercise page, at Common mistakes · `fresh`, so it goes next to everyone already in the series
Every exercise and stretch now lists its two or three most common form mistakes, right beside the 3D figure.
- Each one says what it looks like, what to do instead and why it matters.
- Find them in How to during a workout, on each exercise's page and on every stretch.
- Between sets, the rest timer shows one to watch on your next set, a different one each set.
- They're part of the app, so they work with no signal, in every language.
Did you know? Rather not see them on the rest timer? Turn off Form checks while resting in Settings › Workout. ([Form cues](form-cues.md))

### W63 · Supersets, built for you (**New**, 2026-11-17)
Free · Lifters · Screen: Settings › Training at Adaptive workouts, with supersets switched on · `fresh`, so it goes next to everyone already in the series
Your adaptive workouts can now pair exercises into supersets for you, with one switch.
- Turn on Pair exercises into supersets in Settings › Training › Adaptive workouts.
- Exercises that don't share muscles go back to back, like a press and a row, so each rests while you do the other.
- The rest after each round is shorter, and the time saved fits more training into the length you pick.
- Heavy squats and deadlifts stay on their own, and you can split any pair on Today.
Did you know? The same section has a Warm-up sets switch, for days you'd rather warm up your own way. ([Adaptive workout options](adaptive-options.md))

### W64 · Your club, between workouts (**New**, 2026-11-17)
Free · Lifters · Screen: none (Friends › Clubs is a signed-in screen, `shot: false`) · `fresh`, so it goes next to everyone already in the series
Clubs now have a chat and crew sessions, so the people you train with can talk and meet up.
- Open Friends › Clubs, pick a club and tap Chat to message everyone in it.
- Plan a crew session with a name, a day and a time, and members tap I'm in.
- Everyone who's in gets a reminder an hour before.
- Post your workout afterwards and you show as trained, with the friends you trained with tagged.
Did you know? Notify me in each club's chat turns its pushes off, and a chat sends at most one an hour. ([Friends](friends.md))

### W65 · Vote for what we build next (**New**, 2026-11-17)
Free · Lifters · No screenshot (`shot: false`) · `fresh`, so it goes next to everyone already in the series
Liftsmith has a community now: suggest ideas, vote for the ones you want and report bugs.
- Open Settings › Help › Community.
- Tap the arrow beside an idea to vote for it. The most wanted rise to the top.
- Report a bug with a screenshot that only you and the team see.
- Each post shows where it is, from Under review to Shipped, and you hear when an idea you voted for ships.
Did you know? The roadmap and changelog are on the website too, at getliftsmith.com/community. ([Community](community.md))

### W66 · Training seasons start Monday (**New**, 2026-11-17)
Free + Pro · Lifters · Screen: the Season screen · `fresh`, so it goes next to everyone already in the series
Season 1, Ember, starts on Monday: ten weeks, a track of 20 tiers, and rewards you can only earn this winter.
- You climb by meeting your own weekly goal. Days past it earn nothing, so two days a week climbs as fast as five.
- Tiers bring season-only badges, an avatar, an accent and the Ember theme with its app icon, yours to keep.
- Miss a week and the next goal week pays its bonus twice. The last week counts double.
- Every new best has a 1 in 6 chance to drop the season's rare plates.
Did you know? Rather not see seasons? Turn off Training seasons in Settings › Look and feel. Your training still counts. ([Training seasons](seasons.md))

### G3 · Put your class schedule on your gym's page (**New**, 2026-11-17)
Free · Gyms · No screen (it needs an official gym) · `fresh`, so it goes next to gyms already in the series
Members can see this week's classes on your gym's page, in the app and on the website.
- Add each class once: its type, days, start time and length. Most need no typing at all.
- Add the instructor, the room and a short note, like how to book.
- Off for a holiday? Tap the date and the class shows as not running that day.
- Members add the next class to their calendar in one tap.
Did you know? Times are your gym's own clock, so members see 6 PM as 6 PM. Bookings stay with you. ([Gyms](gyms.md) "Class schedules")

### W67 · Rehab in phases, moved by pain (**New**, 2026-11-17)
Pro · Physios · No screenshot (the physio's own client report) · `fresh`, so it goes next to everyone already in the series
Each rehab program now has three phases, from calming the area to full use, and a plain pain rule that says when to move.
- Pick the phase to start in when you assign: Calm and move, Build strength or Back to full use.
- After six sessions with pain 2 or less after the last three, and no flare the next day, the client's report says ready for the next phase.
- Pain 5 or more after two of the last three, or a flare the next day, says go back a phase.
- Send the next phase in one tap. It replaces the old one on their phone, so their history carries on.
- Clients rate how the area feels the day after rehab, which is often what tells you the most.
Did you know? Turn on Let them move phases on their own and their app offers the next phase when the rule says so. You still see every move. ([Trainer mode](trainer-mode.md) "Rehab protocols")

### W68 · Find a gym that's open right now (**New**, 2026-11-19)
Free · Lifters · No screenshot (the finder needs the reader's location) · `fresh`, so it goes next to everyone already in the series
Find gyms near you now says which gyms are open, and when they close or open next.
- Open now shows the closing time, and Closes soon turns amber in the last hour.
- Closed gyms say when they open: later today, tomorrow or which day.
- Tap Open now above the list to hide the closed ones, on the map too.
- It's worked out on your own clock, for gyms near you.
Did you know? A gym's hours wrong? Report a problem on its page, or claim it and set them yourself. ([Gyms](gyms.md) "Open now")

### W69 · Your runs and matches now count in your recovery (**New**, 2026-11-19)
Free · Lifters · Screenshot of Body › Muscles · `fresh`, so it goes next to everyone already in the series

Turn on Count workouts from other apps, and the workouts in your phone's health app shape your recovery map and tomorrow's plan.
- Runs, rides, sports and classes come in each time you open the app.
- Each one tires the muscles it uses, more the longer it ran.
- Tomorrow's plan works around tired legs after a long run or match.
- They never count as Liftsmith workouts, and nothing counts twice.
Did you know? It's in Settings › Connected apps, and the list under the recovery map on Body shows what's being counted. ([Workouts from other apps](outside-workouts.md))

### W70 · Form videos with notes in the video (**New**, 2026-11-19)
Pro (coaching) · Coaches · No screenshot (needs a client and a video) · `fresh`, so it goes next to every coach already in the series
Clients can now film a set in the app and send it to you, and you answer right on the video.
- They tap Send a form video in Coaching, pick the lift and say what to check; five seconds to get into place, up to a minute.
- You get a notification. Slow it to half or quarter speed, pause where it matters and add a note pinned to that second.
- They tap a note to jump to that moment, and can answer with a note of their own.
- Videos stay private to the two of you and go when either of you ends coaching.
Did you know? Clients under 18 can't send form videos. Sending one is free for clients. ([Trainer mode](trainer-mode.md) "Form videos")
### W71 · Find a routine another lifter made (**New**, 2026-11-19)
Free · Lifters · No screenshot (the routines come from our server in lifters' own words) · `fresh`, so it goes next to everyone already in the series
The new routine library has routines other lifters published, ready to save in a tap.
- Search by words, pick a goal, or turn on Fits my gym to see only routines your gym has everything for.
- Save one and it lands in your routines, ready to start or change.
- Rate it with stars once you've saved it. Stars show from three ratings.
- Publish your own from its editor, with or without your name. Only exercises and sets go out, never weights or notes.
Did you know? Every published routine gets its own page on the website, so you can share it with anyone. ([Routine library](routine-library.md))


### W72 · Run the whole team's lift from one tablet (**New**, 2026-11-19)
Free · School coaches · No screenshot (Coaching's team page needs a verified school coach) · `fresh`, so it goes next to everyone already in the series

Team sessions put one workout for your whole team on one tablet.
- Start one from your team's card in Coaching and pick a routine.
- Athletes tap their first name and log their own sets, the weight starting where they left off.
- The board shows who hasn't logged a set yet, never a weight.
- End it and each athlete's sets are saved to their own account.
Did you know? No reception in the weight room? Sets wait on the tablet and go up when it's back. ([School teams](school-teams.md) "Team sessions")

### W73 · Every location of your gym chain (**New**, 2026-11-19)
Free · Lifters · No screenshot (a chain's page needs gyms from the server) · `fresh`, so it goes next to everyone already in the series
Gyms that belong to a chain now show its logo and a link to every one of its locations.
- On a chain gym's page, tap See all locations under its name.
- The list starts with the branches nearest where you last looked for gyms.
- Tap a branch to see its hours and add it with its equipment in one tap.
- On the website, each chain has its own page listing every branch.
Did you know? Train at two branches? Add both as gyms and Liftsmith plans each workout for the equipment where you are. ([Gyms](gyms.md) "Gym chains")

### W74 · Training through pregnancy and after birth (**New**, 2026-11-19)
Free · Lifters, but not accounts whose synced profile says male (`notMale`) · Screenshot of the setting · `fresh`, so it goes next to everyone already in the series
Pregnancy and postpartum mode changes every workout with the week, the way injury mode does.
- Set it up in Settings › Body and units: pick pregnant or had my baby, then the weeks on a stepper.
- Loads come down as the weeks go by, and every set stops well short of failure.
- Later in pregnancy, nothing lying on your back or belly, no jumps and no crunches.
- After birth, a gradual return over about 16 weeks, two weeks longer after a C-section.
Did you know? It's free, it stays on your phone, and every change says why on Today. ([Pregnancy and postpartum mode](pregnancy.md))
### G4 · See how members use your gym (**New**, 2026-11-19)
Free · Gyms · No screen (it needs an official gym with five lifters) · `fresh`, so it goes next to gyms already in the series
Your gym's page in the app now shows how lifters train there, with one thing to do next.
- How many lifters trained there in the last four weeks, and how that compares with the four weeks before.
- The busy hours, with the busiest day and time, and your quietest weekday hour to tell members about.
- The equipment members use most, and any in your setup nobody has touched.
- Open equipment problem reports come first, because lifters' plans skip that equipment until you tap Fixed.
Did you know? It's totals only, from lifters who count their gym visits, and it starts once five lifters have trained there. You never see who. ([Gyms](gyms.md) "Owner insights")

### W75 · A gentle routine when something hurts (**New**, 2026-11-22)
Free · Lifters · Screenshot of Injuries · `fresh`, so it goes next to everyone already in the series
Logged an injury and you don't have a physio? A short bodyweight routine is there when you're ready, on Injuries and in a coach's note.
- It shows for an injury you've already logged, once nothing else covers that area.
- Open it from Injuries, or from the note on Today, and add it in one tap.
- It's bodyweight, short enough to do at home, and it can sit beside your lifting.
- It never says what's wrong or what will fix it. It's a starting point, not a treatment.
Did you know? A program from a physio for the same area replaces it, so you aren't asked twice.

### P2 · Set the reps, the seconds and a cue (**New**, 2026-11-22)
Pro · Physios · No screenshot (the routine builder for a physio's own clients) · `fresh`, so it goes next to physios already in the series
A rehab routine can now carry exactly what you want each exercise to be: the reps or the seconds, and a short cue.
- In the routine builder, step the reps or the seconds on each exercise. Leave it empty and the app picks the reps.
- Holds start in seconds, so a timed exercise stays in time, not in reps.
- Add a short cue under the exercise, the one thing you want them to remember.
- Clients follow it as written. An older phone still opens the routine and simply leaves the cue out.
Did you know? The pain checks, the times a week and the three phases work the same as before. ([Trainer mode](trainer-mode.md))

### W76 · Pro for a club that keeps training (**New**, 2026-11-22)
Free · Lifters · No screenshot (Friends needs an account) · `fresh`, so it goes next to everyone already in the series
Run a club where people actually train, and Pro is free for you while they keep it up.
- Five or more members, you included, each finish a workout in the last 14 days.
- One club has to reach it. Two quieter clubs don't add together.
- A club you only joined doesn't count. You have to be the one who started it.
- It stays on while the club keeps training, and it stops when that fortnight goes quiet.
Did you know? The club says so on its page, and the Pro screen says it comes with your account. ([Growth](growth.md) "Campus clubs")

### W77 · Amy speaks your sets (**New**, 2026-11-23)
Pro · Lifters · No screenshot (Settings › Workout) · `fresh`, so it goes next to everyone already in the series
The voice coach can now use Amy, a clear English voice built into the app, or keep your phone's text-to-speech.
- Turn on Voice coach in Settings › Workout, then pick Phone voice or Amy.
- Amy is Pro and English only. She stays offline once the app is installed.
- If Amy can't load, cues fall back to your phone's voice automatically.
- Phone voice can pick among the voices your device lists, in every app language.
Did you know? The free voice coach and lock-screen rest cues still use system speech when you need them. ([Delightful extras](delightful-extras.md))

### C10 · Assign a season program to the whole roster (**New**, 2026-11-24)
Pro · Coaches · No screenshot (Coaching › Programs) · `fresh`, so it goes next to coaches already in the series
Put Upper/Lower or Push/Pull/Legs on your clients or school team for N weeks — athletes follow once, Today runs the right day, and a calendar shows who has lifted.
- In Coaching › Programs, start from Upper/Lower or Push/Pull/Legs, set the weekdays, then Assign to… clients or a team.
- Athletes get a push and Follow this program once on Today. Their own progression picks the weights.
- On a scheduled weekday, Today shows that day's workout. Off days stay rest — no lift scheduled.
- Open the program calendar to see Done and Not yet for each day. School teams show first names only, never weights.
Did you know? You can assign the same way from a school team card or a single client's report. ([Coaches' programs](coach-programs.md))

### C11 · Your athletes get a My team dashboard (**New**, 2026-11-25)
Free · School coaches · No screenshot (My team needs a team) · `fresh`, so it goes next to everyone already in the series
Athletes on your school team now open My team: their team, you as their coach, the programs you assigned, team chat and a chat with you, all on one screen.
- Add athletes who already coach with you straight from your team card. They get an invite and join with one tap.
- Athletes no longer see Programs, Athletes or Setup. My team shows them only what they need.
- Team chat is for the whole team and you. You can delete any message, and athletes show by first name.
- Assigned programs sit on My team with Follow, and the week board shows who has trained.
- Athletes following a program see it on Today with what's up next, and their month sits on My team.
Did you know? Team links now work when an athlete signs in after opening them, so nobody is left off the roster. ([School teams](school-teams.md))


**New, 2026-11-25.** The coach assignment tip includes the month calendar for scheduling workouts and rest days.

**New, 2026-11-26.** The "Share and sell your programs" email gets a point on phases (Build, a one-tap Deload week, Peak) and coach-set reps with Auto as the default.

**New, 2026-11-26.** The "Assign a season program" email's Did you know line adds changing a day for one client from their report.

**New, 2026-11-26.** The My team email gets a point on "From your coach" on Today, Up next and the month on My team.

**New, 2026-11-26.** The "Share and sell your programs" email's Did you know line adds Run the days in order.

**New, 2026-11-26.** "Your workout on your wrist" (`watches`) now waits for the `wearOnPlay` admin flag and goes out next (`fresh`) once it's on, with a new picture: the Wear OS app's own screens (`scripts/email-watch.mjs`, drawn from the watch's layout by `scripts/wear-shots/`) instead of Connected apps. Anyone who got Getting started's new watch step skips it (`coveredBy: "tour:watch"`). Melvin, 2026-11-26: "for the emails we send out for new users, can you add the fact that we now have support for wear os (android) smart watches, dont forget to add screen shots to those emails".

**New, 2026-11-26.** "Labs: log sets without touching the screen" (`labs-hands-off`) gets a point for hands-free watch sets (`labWatchAuto`, [Watch apps](watch-apps.md) "Hands-free watch sets"), in every language. It extends that email rather than adding one, so the screenshot stays as it is.

**New, 2026-11-26.** "Your workout on your wrist" (`watches`) gets a point for changing the weight and reps on the watch and answering how an exercise felt ([Watch apps](watch-apps.md) "Adjust and rate a set"), in every language. It extends that email rather than adding one, so its picture stays as it is.

**New, 2026-11-26.** "Your workout on your wrist" (`watches`) adds Machine taken to its Log set point (the email already has five points) ([Watch apps](watch-apps.md) "Machine taken"), in every language. It extends that email rather than adding one, so the screenshot stays as it is.

**New, 2026-11-26.** "Today's workout on your watch face" (`watch-today`): the Wear OS tile and complication, the Apple Watch complication and the Garmin glance with today's call ([Watch apps](watch-apps.md) "Today on the watch face"), with a screenshot of Today, in every language.

**New, 2026-11-26.** "Labs: the camera as a coach" (`labs-coach`) gets a fifth point for wrist bar speed (`labWatchSpeed`, [Watch apps](watch-apps.md) "Bar speed from the wrist"), in every language. It extends that email rather than adding one, so the screenshot stays as it is.

**New, 2026-11-26.** "Leave your phone in the locker" (`watch-alone`): phone-free workouts on Wear OS, Apple Watch and Garmin, Start on watch, logging on the wrist and the phone saving it later ([Watch apps](watch-apps.md) "Phone-free workouts"), with a screenshot of Today, in every language. It waits for the `wearOnPlay` flag like the other watch emails.

**New, 2026-11-27.** "Put your gym on your own website" (`gym-widgets`, gym owners): the class schedule, equipment and badge widgets for the gym's own site, where to find them and how to paste the code ([Gyms](gyms.md) "Website widgets"), in every language, without a screenshot like the other role emails.

**New, 2026-11-27.** "Share the numbers you're proudest of" (`share-stats`): the small share button beside every estimated max, heaviest set, best for a rep count and recent personal best ([Sharing](sharing.md) "Share one stat"), with a screenshot of Progress at New bests, in every language.

**New, 2026-11-27.** "One move a day for 30 days" (`thirty-day`): the twelve 30-day challenges, Tools › 30-day challenges, the one-tap Done on Today, a missed day that waits and the printable calendar on the website ([30-day challenges](thirty-day-challenges.md)), with a screenshot of the challenge list, in every language.

**New, 2026-11-27.** "Print a workout on one page" (`printable-plans`): the printable page and free PDF of every program, public routines on one page and Print routine in the app with the next weights and a QR code ([Printable plans](printable-plans.md)). Its picture is the dumbbell full body's sheet as it prints (`art: "print"`, drawn by `node scripts/program-pdfs.mjs --email`), in every language.

**Extended, 2026-11-27.** "Leave your phone in the locker" (`watch-alone`) gets a fifth point: Start timer on the wrist for planks, wall sits and hangs, with taps at 3, 2, 1 and halfway ([Set timer](set-timer.md) "Started from the watch"), in every language. It extends the watch email rather than adding one, and still waits for the `wearOnPlay` flag.

**New, 2026-11-27.** "Stars for every lift you keep coming back to" (`lift-mastery`): mastery stars at 25, 100, 300 and 1,000 sets, where they show, and the figure colours, profile titles and share card frames they unlock ([Lift mastery](lift-mastery.md)), with a screenshot of the Locker's new figure colours, frames and titles, in every language.

**New, 2026-11-29.** "Plan your week, and hear it back" (`plan-my-week`): Plan my week on Today, the days, 15-minute times and gym, reminders that quote the plan, and the week on Today ([Plan my week](week-plan.md)), in every language. Its screenshot is the Plan my week sheet, opened from Today's card.

**New, 2026-11-29.** "Missed a week? Earn it back" (`earn-week-back`): one workout past the goal the week after saves a missed week, which keeps the streak without adding to it, how Today and Awards count it, and that a freeze goes first and it works once every four weeks ([Engagement and juice](engagement-and-juice.md) "Earn the week back"), with a screenshot of the streak card on Awards, in every language.

**New, 2026-12-04.** "Want less game chrome? Keep it simple" (`keep-it-simple`): Settings › Look and feel hides XP, quests, league, crates and seasons from Today and Done while progress still accrues; Awards stays; Lean stays motion-only ([Engagement and juice](engagement-and-juice.md) "Keep it simple"), in every language, without a screenshot (`shot: false`).

**Extended, 2026-11-29.** "Training on the road" (`travel`) gets a fifth point: back after a break, Today says clean slate and the first week back is easier on its own ([Fresh starts](fresh-starts.md)), in every language. Coming back from a trip is when it matters most, so it extends that email rather than adding one.

**New, 2026-12-04.** "Send a GIF in chat" (`chat-gifs`): Giphy GIFs (G/PG only) in coach chat and club chat, anyone in the thread ([Trainer mode](trainer-mode.md) "Chat GIFs", [Friends](friends.md)), in every language, without a screenshot (needs a signed-in chat).

**New, 2026-12-04.** "Send a voice message to your coach" (`coach-voice-messages`): hold-to-record voice clips in coach 1:1 chat ([Trainer mode](trainer-mode.md) "Voice messages in coach chat"), in every language, without a screenshot (needs a signed-in chat and the microphone).

**New, 2026-12-04.** "Later sets learn from earlier ones" (`mid-workout-adjust`): later sets of the same exercise adapt from how earlier ones in this workout went, with a why under the target and no extra tap during a set ([Mid-workout set adjustment](mid-workout-adjustment.md)), in every language. Screenshot: regenerate with `ONLY=mid-workout-adjust` after `npm run build:static` (stand-in from set-types until then).

**New, 2026-12-04.** "Your Forge Score, one number to quote" (`forge-score`): Progress's relative-strength number (50 is typical for your size), Bring up for the lagging lift, share, and free muscle bars ([Stats and recovery map](stats-and-recovery-map.md) "Forge Score"), in every language (no screenshot; opens `#/stats/strength`). **2026-12-06:** a point on the same email — squat, bench, deadlift and overhead press use the middle Liftsmith lifter in your sex and weight group when that cell is dense.

**New, 2026-12-05.** "Two hundred plans, ranked for you" (`official-plans`): Browse plans (~200 first-party workouts and multi-week programs), search, For you / Popular / New, likes that pin to the top, Best for lines, free starter shelf and Pro for the rest ([Official Plans](official-plans.md)), with a screenshot of `#/plans`, in every language. **Updated 2026-12-08:** each plan has a one-sentence description and tags; quick tag filters (glutes, chest, arms…) sit under search; ranking also keeps popular / high-demand plans near the top.

**New, 2026-12-04.** "Ask your AI assistant about your training" (`ai-assistant`, Pro): connect your own AI assistant to your account, what to ask it, that it can only read and gets the same numbers as the app, what it sees by default and the three opt-ins (body fat, recovery, injuries), what is never shared, and Allow, Settings › Connected apps and Disconnect ([AI assistant](ai-assistant.md)), in every language. It never names the assistant (no other app's name), and it goes without a picture (`shot: false`): Connected apps' AI assistants only shows the lifter's own connections, so the button opens Connected apps. **Updated 2026-12-10:** the same email says training includes custom exercises, gyms and progress, and that food totals from a food app are a fourth opt-in, off until the lifter turns it on.

**New, 2026-12-06.** "Pro for the life of the service" (`lifetime-pro`): lifetime personal Pro on the website, life-of-service wording, free export, cancel open subscriptions, Coach stays separate ([Money](money.md) "Lifetime Pro on the web"), in every language, without a screenshot (`shot: false`) until the paywall shot is ready.

**New, 2026-12-08.** "Your workout stays on the lock screen" (`lock-screen-live`): Finish leaves a Workout done card for a few minutes, iPhone Live Activity Log set / +30 s act in place on iOS 17+, and Android 16 / the Live Activity cut the progress bar into one segment per exercise ([Workout screen](workout-screen.md)), in every language, without a screenshot (`shot: false`; needs a phone lock-screen capture). The button opens Settings › Workout.
**New, 2026-12-05.** "Personal bests and Workout done on your wrist" (`watch-celebrate`): personal-best flashes and Workout done summaries on Wear OS, Apple Watch and Garmin; Wear OS ongoing status and weekly goal on the complication; Apple Double Tap and Always On; Garmin celebrate without a duplicate Garmin Connect activity ([Watch apps](watch-apps.md) "Celebration on the wrist"), in every language, without a screenshot (`shot: false`).

**New, 2026-12-08.** "Your phone, a little more yours" (`native-phone-polish`): rich celebration haptics, Spotlight / dynamic shortcuts, widget light and dark, iOS home quick actions, Android splash and predictive back ([Voice and system shortcuts](voice-and-system-shortcuts.md), [Engagement and juice](engagement-and-juice.md), [Platform deltas](platform-deltas.md)), in every language, without a screenshot (`shot: false`).

**New, 2026-12-05.** "Milestones get their moment" (`milestones`): first workout and count headlines, plate and body-weight clubs named in the PR banner and on Done, finished deload / block / program cards with what comes next, Lean keeping the cards, and saves that say so ([Delightful extras](delightful-extras.md) "Milestone moments"), in every language, without a screenshot (`shot: false`; the end screen varies with what happened).

**New, 2026-12-05.** "More from the desktop web app" (`web-desk-pwa`): keyboard search, rest in the tab title, floating rest timer, richer install; Media Session declined so music keeps the media keys ([Desktop layout](desktop-layout.md)), in every language, without a screenshot (`shot: false`).

**New, 2026-12-07.** "Done for today on your widgets" (`done-today-widget`): after today's workout the home-screen widgets, the Quick Settings tile, the iPhone control and the watch faces say Done for today with when you're back, and the button opens the app ([Delightful extras](delightful-extras.md), [Platform deltas](platform-deltas.md)), in every language, without a screenshot (`shot: false`): the widgets are native, and the demo lifter never reaches a finished day.

**New, 2026-12-07.** "Answer a friend's gym check-in in one tap" (`checkin-replies`): On my way, Get it! or Next time on a friend's check-in, sent to them as a push and in Activity ([Friends](friends.md)), in every language, without a screenshot (`shot: false`): a check-in only exists between two signed-in friends.

**New, 2026-12-07.** "Forged: your year in lifting" (`forged`): flipbook year story from 26 December through mid-January, Today card for the first week, share cards, New Year challenge (4/8/12 by 31 January) and a 27 December recap email that opens Forged ([Forged](forged.md)), in every language, without a screenshot (`shot: false`) until weekly shots exist.

**New, 2026-12-08.** "Quiet moments that still say what to do next" (`quiet-moments`): ordinary Done names the next ready muscle, rest days say Recovery is the work with the next training day, secrets stay off this list ([Delightful extras](delightful-extras.md) "Quiet moments pass"), in every language, without a screenshot (`shot: false`).

**New, 2026-12-08.** "Meet Liftsmith Coach" (`liftsmith-coach`, both tiers): the in-app AI coach you can message, what to ask it, the changes it can make (each one a card you approve first), that it sticks to the lifter, training, recovery and nutrition advice, and the credits (Pro 20 a month, 5 free after the first finished workout), with Settings › Liftsmith Coach's Ask first / Apply with undo / Never change anything as the Did you know ([Liftsmith Coach](liftsmith-coach.md)), in every language, without a screenshot (`shot: false`): the chat only exists for a signed-in adult with credits. The button opens Today, where the coach bubble is.

**Updated 2026-12-09.** `liftsmith-coach` adds a point that it can log a weigh-in or update goal, experience, height, age, sex or units (same confirm card); still never pregnancy, cycle, name or privacy switches ([Liftsmith Coach](liftsmith-coach.md)).

**Updated 2026-12-10.** `liftsmith-coach` says it can look up how a lift went, and that Ask Liftsmith Coach is there between sets ([Liftsmith Coach](liftsmith-coach.md)).

**Updated again 2026-12-10.** `liftsmith-coach` adds saving a library routine, switching gyms and editing a routine to the existing plan-and-save point, still five points ([Liftsmith Coach](liftsmith-coach.md)).

**New, 2026-12-08.** "Did you know? Rate Liftsmith when you're ready" (`dyk-rate`, round-up): store rating asks at happier milestones (PR, weekly goal, season, workout or 30-day challenge), a cool-off after discard/feedback/paywall/crash/trial lapse, and Settings › Help › Rate Liftsmith opens the listing ([Growth](growth.md) "Wider moments, cool-off and Rate Liftsmith"), in every language, without a screenshot (`shot: false`).

**Updated 2026-12-16.** `gym-setup` adds a point on change plates / 1.25 lb microplates under Plates, and the Did you know says home pound gyms start with 1.25 lb while commercial pound kits stay at 2.5 lb ([Training engine](training-engine.md) "Plates").

**New, 2026-12-17.** "Two hundred plans, ranked for you" (`official-plans`) extends with filter chips (workout vs program, days a week, tags), Template wording, and a Did you know that standing programs keep built-in rules while Official Plans use your progression ([Official Plans](official-plans.md)); `fresh` moved so it goes next again. Screenshot unchanged.

**Updated 2026-12-08.** `official-plans` trimmed to five points (weekly max): ~30 free shelf / Pro for the rest, filters and tags, save a day without leaving a standing program, From Liftsmith library days and save counts on cards; `fresh` set to 2026-12-08 so it goes next again ([Official Plans](official-plans.md) Phase B).

**Updated 2026-12-19.** `official-plans` folds in trap-bar / quiet-home / twenty-minute free plans, For you / Popular soft-boost from save counts, and public pages that can show saves; `fresh` set to 2026-12-19 so it goes next again ([Official Plans](official-plans.md) Phase C).

**New, 2026-12-30.** "Swap or exclude an exercise before you start" (`today-swap-exclude`): tapping any planned exercise on Today opens its 3D how-to and in-sheet Swap before Start (preserved across length/call changes), Don't suggest this exercise again (`training.excluded` in Plan details), Push days stepping the lead lift up a rep or load notch, and cousin-lift starting weights ([Today screen](today-screen.md), [Pick weights](pick-weights.md), [Training engine](training-engine.md)), in every language, without a screenshot (`shot: false`; the Today exercise sheet opens on tap).
