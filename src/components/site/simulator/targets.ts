// Maps every feature (193) and every connection (24) in src/content/features.ts to an exact
// interactive setup on the Liftsmith simulator (/simulator/). simulator.test.ts verifies full
// coverage so adding or renaming a feature on /features/ never drifts from the simulator.

import type { SimDevice, SimState } from "./state";

export interface SimJump {
  device?: SimDevice;
  hint: string;
  setup: (s: SimState) => void;
}

const openWorkout = (s: SimState, exIndex = 0) => {
  s.screen = "workout";
  s.exIndex = exIndex;
  s.setIndex = 1;
  s.workoutPhase = "set";
};

export const SIM_FEATURE_TARGETS: Record<string, SimJump> = {
  // 1. A plan that adapts
  adaptive: {
    hint: "Pick a gym and change the workout length to see which lifts fit.",
    setup: (s) => {
      s.screen = "today";
    },
  },
  "workout-generator": {
    hint: "Switch gyms or choose 25, 35, 50 or 70 minutes to see the plan change.",
    setup: (s) => {
      s.screen = "today";
      s.minutes = 50;
    },
  },
  "just-one-lift": {
    hint: "Toggle 'Just 1 lift (10 min)' to trim today to a single anchor lift, or unfold the rest.",
    setup: (s) => {
      s.screen = "today";
      s.justOneLift = true;
    },
  },
  "plan-my-week": {
    hint: "Tap weekday chips in the Plan My Week sheet to schedule days, times and gyms.",
    setup: (s) => {
      s.screen = "today";
      s.sheet = "planWeek";
    },
  },
  "fresh-start": {
    hint: "Inspect the Clean Slate banner: 1 fewer set per lift and +2 RIR margin for your first week back.",
    setup: (s) => {
      s.screen = "today";
      s.freshStartBanner = true;
      s.call = "easy";
    },
  },
  "usual-time": {
    hint: "See learned weekday start times (17:00 Tue/Thu, 09:30 Sat) under Reminders.",
    setup: (s) => {
      s.screen = "settings";
      s.settingsSection = "reminders";
    },
  },
  "pick-weights": {
    hint: "Tap the star on any planned exercise to boost how often the generator picks it.",
    setup: (s) => {
      s.screen = "today";
    },
  },
  "today-swap-exclude": {
    hint: "Tap any planned lift on Today to swap it before starting, or mark an exercise never to suggest again.",
    setup: (s) => {
      s.screen = "today";
      s.exIndex = 0;
      s.sheet = "swap";
    },
  },
  "mid-workout-adjust": {
    hint: "Rate effort '0 RIR (Max)' or '4+ RIR (Easy)' to watch Set 3 adjust its target weight and why.",
    setup: (s) => {
      openWorkout(s, 0);
      s.setIndex = 2;
      s.effortRir = 0;
      s.weightDelta = -1;
      s.midAdjustedNote = "Adjusted −2.5 kg after 0 RIR on Set 1 to stay in your 1–2 RIR target.";
    },
  },
  "auto-supersets": {
    hint: "Notice A1 Bench Press + A2 Barbell Row paired together while heavy squats stay alone.",
    setup: (s) => {
      s.screen = "today";
      s.autoSupersets = true;
    },
  },
  splits: {
    hint: "Switch between Adaptive, Push / Pull / Legs, Upper / Lower and Full Body splits.",
    setup: (s) => {
      s.screen = "today";
      s.split = "ppl";
    },
  },
  readiness: {
    hint: "Tap Great, Okay, Low or Sore to override Today's call and see every target respond.",
    setup: (s) => {
      s.screen = "today";
      s.sheet = "whyCall";
    },
  },
  "health-readiness": {
    hint: "Inspect how Sleep (8h 12m), HRV (68 ms) and Resting HR (51 bpm) nudged Today's call to Push.",
    setup: (s) => {
      s.screen = "today";
      s.sheet = "whyCall";
    },
  },
  blocks: {
    hint: "Review Week 3 of 4 Build (1–2 RIR) and test starting a Deload week in one tap.",
    setup: (s) => {
      s.screen = "today";
    },
  },
  why: {
    hint: "Read the plain-words reason directly below every exercise and set target — never hidden behind a tap.",
    setup: (s) => {
      s.screen = "today";
    },
  },
  "short-on-time": {
    hint: "Drag or tap the duration chips (20 / 35 / 50 / 75 min) to trim exercises from the end.",
    setup: (s) => {
      s.screen = "today";
      s.minutes = 30;
    },
  },
  injury: {
    hint: "Toggle Left Shoulder sensitivity and return to Today to see Landmine Press replace Overhead Press.",
    setup: (s) => {
      s.screen = "gyms";
      s.subTab = "injury";
      s.injuryShoulder = true;
    },
  },
  "rehab-done": {
    hint: "See the graduated rehab card that folds cleared tendon exercises cleanly back into normal training.",
    setup: (s) => {
      s.screen = "gyms";
      s.subTab = "injury";
      s.rehabMode = "done";
    },
  },
  "rehab-self": {
    hint: "Preview gentle self-guided mobility and isometric loading without needing a linked physio.",
    setup: (s) => {
      s.screen = "gyms";
      s.subTab = "injury";
      s.rehabMode = "self";
    },
  },
  "rehab-end": {
    hint: "Inspect what happens when a clinician closes an assigned rehab block and restores your split.",
    setup: (s) => {
      s.screen = "gyms";
      s.subTab = "injury";
      s.rehabMode = "ended";
    },
  },
  cycle: {
    hint: "Switch between Follicular and Luteal phase readiness adjustments in Body & Health settings.",
    setup: (s) => {
      s.screen = "gyms";
      s.subTab = "modes";
      s.cyclePhase = "luteal";
    },
  },
  pregnancy: {
    hint: "Explore trimester-aware core/supine swaps, effort-first cues and postpartum return pacing.",
    setup: (s) => {
      s.screen = "gyms";
      s.subTab = "modes";
      s.pregnancyMode = "trimester2";
    },
  },
  "goal-planner": {
    hint: "Adjust your Bench Press target max to see the projected date and weekly pace needed.",
    setup: (s) => {
      s.screen = "gyms";
      s.subTab = "goals";
    },
  },

  // 2. The workout
  logger: {
    hint: "Tap 'Log set' — particles burst, rest starts automatically and Set 2 is pre-filled.",
    setup: (s) => {
      openWorkout(s, 0);
    },
  },
  "rest-timer": {
    hint: "Preview the ongoing lock-screen countdown, Android 16 Now Bar chip and iOS Live Activity.",
    setup: (s) => {
      openWorkout(s, 0);
      s.workoutPhase = "rest";
      s.sheet = "lockscreen";
    },
  },
  plates: {
    hint: "Bump the weight − / + and watch the barbell sleeve diagram recalculate exact plates per side.",
    setup: (s) => {
      openWorkout(s, 0);
    },
  },
  bumperPlates: {
    hint: "Home Garage Gym uses full-diameter colour bumper plates on the bar diagram.",
    setup: (s) => {
      s.gymId = "garage";
      openWorkout(s, 0);
    },
  },
  warmups: {
    hint: "See ramped warm-up sets (bar → 50% → 75%) before working sets, or skip warm-ups in one tap.",
    setup: (s) => {
      openWorkout(s, 0);
      s.setType = "warmup";
    },
  },
  demos: {
    hint: "Inspect the 3D hologram demo card with primary/secondary muscles lit.",
    setup: (s) => {
      openWorkout(s, 0);
      s.sheet = "demo";
    },
  },
  "form-mistakes": {
    hint: "Review common mistakes and plain-language fixes right under the 3D exercise figure.",
    setup: (s) => {
      openWorkout(s, 0);
      s.sheet = "demo";
    },
  },
  "set-types": {
    hint: "Switch between Working, Warm-up, Drop set (−20% strip) and Rest-pause mini-sets.",
    setup: (s) => {
      openWorkout(s, 0);
      s.setType = "drop";
    },
  },
  "timed-sets": {
    hint: "Start the 60 s Front Plank hold timer; step seconds by 1 s and log seconds held.",
    setup: (s) => {
      openWorkout(s, 5);
      s.workoutPhase = "hold";
      s.holdLeft = 45;
    },
  },
  "each-side": {
    hint: "Incline Dumbbell Press labels weight per hand ('28 kg / hand') so dumbbell math is unambiguous.",
    setup: (s) => {
      openWorkout(s, 2);
    },
  },
  swaps: {
    hint: "Pick a biomechanically matched swap filtered to Ironworks Downtown's equipment.",
    setup: (s) => {
      openWorkout(s, 0);
      s.sheet = "swap";
    },
  },
  "heart-rate": {
    hint: "Watch live BPM and Zone 3 colour badge in the workout header during sets and rest.",
    setup: (s) => {
      openWorkout(s, 0);
      s.heartRate = 142;
    },
  },
  breathing: {
    hint: "Follow the 4-4-4-4 box-breathing pacer between heavy sets to bring heart rate down.",
    setup: (s) => {
      openWorkout(s, 0);
      s.workoutPhase = "rest";
      s.breathingOpen = true;
    },
  },
  "voice-coach": {
    hint: "Toggle Voice Coach cues for next set targets, halfway holds and rest-over chimes.",
    setup: (s) => {
      openWorkout(s, 0);
      s.voiceCoachOn = true;
    },
  },
  "voice-amy": {
    hint: "Preview the natural neural 'Amy' coaching voice option in Workout settings.",
    setup: (s) => {
      s.screen = "settings";
      s.settingsSection = "workout";
      s.voiceAmy = true;
    },
  },
  stretching: {
    hint: "Step through the guided stretch player with 5 s 'Get ready' transition and screen-awake lock.",
    setup: (s) => {
      s.screen = "stretch";
    },
  },
  "workout-parts": {
    hint: "Toggle Warm-up (6 min), Main lifts and Cool-down (5 min) above Today's plan.",
    setup: (s) => {
      s.screen = "today";
      s.warmupPartOn = true;
      s.cooldownPartOn = true;
    },
  },
  "workout-length": {
    hint: "Pick a workout length. The time estimate includes your warm-up and cool-down.",
    setup: (s) => {
      s.screen = "today";
      s.warmupPartOn = true;
      s.cooldownPartOn = true;
      s.minutes = 55;
    },
  },
  "now-playing": {
    hint: "Play, pause or skip tracks on the media bar without leaving your set.",
    setup: (s) => {
      openWorkout(s, 0);
      s.musicPlaying = true;
    },
  },

  // 3. Progress and coaching
  notes: {
    hint: "Act on one-tap Coach's Notes at the top of Progress ('What to do next').",
    setup: (s) => {
      s.screen = "progress";
      s.subTab = "overview";
    },
  },
  plateau: {
    hint: "Tap 'Run 3-week wave fix' on Plateau Detective's Bench Press stall diagnosis.",
    setup: (s) => {
      s.screen = "progress";
      s.subTab = "overview";
    },
  },
  "recovery-map": {
    hint: "Tap muscles on the front and back body figures to inspect freshness % and weekly sets.",
    setup: (s) => {
      s.screen = "body";
      s.subTab = "muscles";
    },
  },
  "advanced-stats": {
    hint: "Review weekly sets per muscle against optimal landmarks and stimulus-to-fatigue balance.",
    setup: (s) => {
      s.screen = "progress";
      s.subTab = "stats";
    },
  },
  bests: {
    hint: "Inspect estimated 1RM, heaviest set and rep-max records with one-tap share icons.",
    setup: (s) => {
      s.screen = "progress";
      s.subTab = "bests";
    },
  },
  "forge-score": {
    hint: "Explore Forge Score (74 · Forged) combining squat, push, pull, hinge and consistency.",
    setup: (s) => {
      s.screen = "progress";
      s.subTab = "overview";
    },
  },
  "calendar-history": {
    hint: "Browse training days on the monthly calendar and tap a session to inspect or repeat it.",
    setup: (s) => {
      s.screen = "progress";
      s.subTab = "history";
    },
  },
  "edit-history": {
    hint: "Edit a logged set weight in past history or tap 'Repeat workout' to run it today.",
    setup: (s) => {
      s.screen = "progress";
      s.subTab = "history";
      s.selectedHistoryEdit = true;
    },
  },
  "exercise-stats": {
    hint: "See per-exercise e1RM trend, rep-max table and mastery progress for Barbell Bench Press.",
    setup: (s) => {
      s.screen = "progress";
      s.subTab = "bests";
    },
  },
  "log-past": {
    hint: "Backfill yesterday's unlogged gym session so recovery and streaks stay accurate.",
    setup: (s) => {
      s.screen = "progress";
      s.subTab = "history";
      s.logPastOpen = true;
    },
  },
  recap: {
    hint: "Flip through November's Monthly Recap: sessions, top PRs, muscle balance and share card.",
    setup: (s) => {
      s.screen = "recap";
    },
  },
  forged: {
    hint: "Experience the annual 'Forged' year-in-review story with total tonnage comparisons.",
    setup: (s) => {
      s.screen = "forged";
    },
  },
  anniversary: {
    hint: "Celebrate 1 year of training with first-week vs today strength gains.",
    setup: (s) => {
      s.screen = "recap";
      s.subTab = "anniversary";
    },
  },
  milestones: {
    hint: "Preview the Workout Done celebration with gold PR badge, tonnage milestone and crate drop.",
    setup: (s) => {
      s.screen = "done";
      s.prMoment = true;
    },
  },

  // 4. Body and health
  body: {
    hint: "Bump body weight and optional body fat % with zero keyboard typing.",
    setup: (s) => {
      s.screen = "body";
      s.subTab = "health";
    },
  },
  "photo-compare": {
    hint: "Compare Day 1 vs Week 14 progress photos (stored locally on-device, never uploaded).",
    setup: (s) => {
      s.screen = "body";
      s.subTab = "photos";
    },
  },
  measurements: {
    hint: "Inspect 9-site tape measurements (waist, chest, arms, thighs) with trend deltas.",
    setup: (s) => {
      s.screen = "body";
      s.subTab = "photos";
    },
  },
  "body-figure": {
    hint: "Toggle 'Shape the figure like me' to reshape 3D figures from height, weight, body fat and tape.",
    setup: (s) => {
      s.screen = "body";
      s.subTab = "health";
      s.shapeLikeMe = true;
    },
  },
  "health-twin": {
    hint: "Explore Health Twin vitals and Fitness Age (31 vs chronological 36) with plain-words breakdown.",
    setup: (s) => {
      s.screen = "body";
      s.subTab = "health";
    },
  },
  "fitness-tests": {
    hint: "Run the Dead Hang, One-Leg Stand or 30 s Chair Stand test against published study norms.",
    setup: (s) => {
      s.screen = "body";
      s.subTab = "health";
      s.sheet = "fitnessTest";
    },
  },
  food: {
    hint: "See protein & calorie insights read from Health Connect / Apple Health — no meal logging in Liftsmith.",
    setup: (s) => {
      s.screen = "body";
      s.subTab = "nutrition";
    },
  },
  "measured-maintenance": {
    hint: "Inspect adaptive TDEE (2,640 kcal) calculated from 14 days of food intake and scale trend.",
    setup: (s) => {
      s.screen = "body";
      s.subTab = "nutrition";
    },
  },
  "your-stats": {
    hint: "Review lifetime workouts, sets, hours trained and total tonnage in one clean summary.",
    setup: (s) => {
      s.screen = "progress";
      s.subTab = "stats";
    },
  },

  // 5. Programs, routines and exercises
  "fixed-programs": {
    hint: "Browse free built-in Classic 5×5, Novice 3×5, Training Max Waves and Calisthenics programs.",
    setup: (s) => {
      s.screen = "programs";
      s.subTab = "plans";
    },
  },
  routines: {
    hint: "Add exercises, toggle an A1/A2 superset and save your custom routine.",
    setup: (s) => {
      s.screen = "programs";
      s.subTab = "builder";
    },
  },
  "routine-library": {
    hint: "Search lifter-published routines filtered by 'Fits my gym', save in one tap and rate 1–5★.",
    setup: (s) => {
      s.screen = "programs";
      s.subTab = "library";
    },
  },
  "official-plans": {
    hint: "Filter ~200 Official Plans by tag (Muscle, Glutes, Dumbbells, Short on time) and pin favourites.",
    setup: (s) => {
      s.screen = "programs";
      s.subTab = "plans";
    },
  },
  "thirty-day": {
    hint: "Track Day 14 of the 30-Day Push-Up Challenge alongside your main program.",
    setup: (s) => {
      s.screen = "programs";
      s.subTab = "challenges";
    },
  },
  "printable-plans": {
    hint: "Preview the one-page printable workout sheet with next weights, 4 write-in columns and QR link.",
    setup: (s) => {
      s.screen = "programs";
      s.subTab = "builder";
      s.sheet = "printPlan";
    },
  },
  library: {
    hint: "Search the 1,000-exercise catalogue with 3D stills, muscle tags and equipment filters.",
    setup: (s) => {
      s.screen = "programs";
      s.subTab = "exercises";
    },
  },
  remix: {
    hint: "Copy a shareable Remix link for your routine (exercises and sets only, never personal weights).",
    setup: (s) => {
      s.screen = "programs";
      s.subTab = "builder";
    },
  },

  // 6. Gyms and equipment
  gyms: {
    hint: "Switch between Ironworks Downtown, Home Garage Gym and Harbour Hotel Fitness.",
    setup: (s) => {
      s.screen = "gyms";
      s.subTab = "equipment";
    },
  },
  "gym-location": {
    hint: "See automatic GPS gym switching when arriving within 150 m of Ironworks Downtown.",
    setup: (s) => {
      s.screen = "gyms";
      s.subTab = "equipment";
    },
  },
  "gym-share": {
    hint: "Share a gym's exact rack, plate and machine list with a training partner via link or QR.",
    setup: (s) => {
      s.screen = "gyms";
      s.subTab = "equipment";
    },
  },
  "gym-finder": {
    hint: "Explore verified gym directory pages with equipment lists, hours and distance.",
    setup: (s) => {
      s.screen = "gyms";
      s.subTab = "finder";
    },
  },
  "gym-amenities": {
    hint: "Check day-pass pricing ($18), chalk policy, sauna and lifting platforms on the gym page.",
    setup: (s) => {
      s.screen = "gyms";
      s.subTab = "finder";
    },
  },
  "gym-news": {
    hint: "Read pinned announcements from gym staff (holiday hours and new calibrated plates).",
    setup: (s) => {
      s.screen = "gyms";
      s.subTab = "finder";
    },
  },
  "gym-problems": {
    hint: "Report an out-of-order machine so Liftsmith routes everyone at that gym around it automatically.",
    setup: (s) => {
      s.screen = "gyms";
      s.subTab = "finder";
    },
  },
  "gym-trainers": {
    hint: "View verified personal trainers coaching out of Ironworks Downtown.",
    setup: (s) => {
      s.screen = "gyms";
      s.subTab = "finder";
    },
  },
  "gym-staff": {
    hint: "Inspect gym owner & staff controls for updating equipment, classes and repair status.",
    setup: (s) => {
      s.screen = "gyms";
      s.subTab = "owner";
    },
  },
  "gym-starter": {
    hint: "Preview the gym's custom QR starter program tailored to its exact floor machines.",
    setup: (s) => {
      s.screen = "gyms";
      s.subTab = "owner";
    },
  },
  "gym-classes": {
    hint: "Browse Ironworks Downtown's weekly Barbell Club and Mobility class schedule.",
    setup: (s) => {
      s.screen = "gyms";
      s.subTab = "finder";
    },
  },
  "gym-open-now": {
    hint: "Filter nearby gyms by 'Open now' (05:00–23:00 live status).",
    setup: (s) => {
      s.screen = "gyms";
      s.subTab = "finder";
    },
  },
  "gym-chains": {
    hint: "Switch across all 6 Ironworks Athletics locations sharing brand details and chain pass.",
    setup: (s) => {
      s.screen = "gyms";
      s.subTab = "finder";
    },
  },
  "gym-insights": {
    hint: "See anonymized member visit peaks, popular machines and repair resolution stats for gym owners.",
    setup: (s) => {
      s.screen = "gyms";
      s.subTab = "owner";
    },
  },
  "gym-widgets": {
    hint: "Preview the embeddable equipment & class schedule badge for a gym's own website.",
    setup: (s) => {
      s.screen = "gyms";
      s.subTab = "owner";
    },
  },
  "buy-next": {
    hint: "Switch to Home Garage Gym to see 'What to buy next' (+48 exercises unlocked by a cable pulley).",
    setup: (s) => {
      s.screen = "gyms";
      s.subTab = "equipment";
      s.gymId = "garage";
    },
  },

  // 7. Friends and sharing
  feed: {
    hint: "Browse friends' finished workouts, PR badges and streaks with zero algorithmic clutter.",
    setup: (s) => {
      s.screen = "friends";
      s.subTab = "feed";
    },
  },
  cheers: {
    hint: "Tap 'Send cheer' on Maya's live squat session — it floats across her workout screen immediately.",
    setup: (s) => {
      s.screen = "friends";
      s.subTab = "feed";
    },
  },
  "check-in": {
    hint: "Tap 'Check in at Ironworks Downtown' to let gym buddies know you're training.",
    setup: (s) => {
      s.screen = "friends";
      s.subTab = "feed";
    },
  },
  challenges: {
    hint: "Compare weekly consistency and club leaderboards in Northside Barbell Club.",
    setup: (s) => {
      s.screen = "friends";
      s.subTab = "challenges";
    },
  },
  "club-chat": {
    hint: "Post in Northside Barbell Club chat or RSVP to Saturday's 10:00 Crew Session.",
    setup: (s) => {
      s.screen = "friends";
      s.subTab = "club";
    },
  },
  "chat-gifs": {
    hint: "Send a celebratory lifting reaction GIF in club chat.",
    setup: (s) => {
      s.screen = "friends";
      s.subTab = "club";
    },
  },
  "campus-clubs": {
    hint: "See active club leader status (5+ weekly active lifters earns automatic Pro).",
    setup: (s) => {
      s.screen = "friends";
      s.subTab = "club";
    },
  },
  profiles: {
    hint: "Preview your optional public profile card (/u/samrivera/) with best lifts and consistency.",
    setup: (s) => {
      s.screen = "friends";
      s.subTab = "profile";
    },
  },
  "tagline-gym": {
    hint: "See custom profile tagline and verified home gym badge on your lifter profile.",
    setup: (s) => {
      s.screen = "friends";
      s.subTab = "profile";
    },
  },
  safety: {
    hint: "Inspect one-tap Mute, Block and Report privacy controls on profiles and posts.",
    setup: (s) => {
      s.screen = "friends";
      s.subTab = "profile";
    },
  },
  "invite-friends": {
    hint: "Track friend invite progress (3 finished workouts = 1 free month of Pro for both of you).",
    setup: (s) => {
      s.screen = "friends";
      s.subTab = "invite";
    },
  },
  share: {
    hint: "Preview the dark holographic workout share card with your personal invite link.",
    setup: (s) => {
      s.screen = "friends";
      s.sheet = "shareCard";
    },
  },
  "screenshot-share": {
    hint: "See the instant Share Training Card sheet that pops up when taking a phone screenshot.",
    setup: (s) => {
      s.screen = "progress";
      s.sheet = "shareCard";
    },
  },
  "share-stats": {
    hint: "Tap the share icon beside any 1RM or rep record on Progress to share a single-stat card.",
    setup: (s) => {
      s.screen = "progress";
      s.subTab = "bests";
      s.sheet = "shareCard";
    },
  },

  // 8. For coaches
  coaching: {
    hint: "Review active clients, compliance, waiting form videos and one-tap program edits.",
    setup: (s) => {
      s.screen = "coaching";
      s.subTab = "trainer";
    },
  },
  "coach-chat": {
    hint: "Read client chat, PR alerts and shared body-shape vitals.",
    setup: (s) => {
      s.screen = "coaching";
      s.subTab = "chat";
    },
  },
  physio: {
    hint: "Switch to Physio mode to manage return-to-lifting protocols and pain trends.",
    setup: (s) => {
      s.screen = "coaching";
      s.subTab = "physio";
    },
  },
  "rehab-phases": {
    hint: "Adjust Priya's next-day pain slider (0–10) to see pain-gated advancement to Phase 3.",
    setup: (s) => {
      s.screen = "coaching";
      s.subTab = "physio";
    },
  },
  "rehab-shape": {
    hint: "Inspect tempo, isometric hold and pain-ceiling rules on a rehab exercise.",
    setup: (s) => {
      s.screen = "coaching";
      s.subTab = "physio";
    },
  },
  "coach-nutrition": {
    hint: "Set daily protein (175 g) and calorie targets that sync directly to the client's Coach's Notes.",
    setup: (s) => {
      s.screen = "coaching";
      s.subTab = "checkins";
    },
  },
  "school-teams": {
    hint: "Explore the free High School Strength & Conditioning team roster (Oakridge Wolves Varsity).",
    setup: (s) => {
      s.screen = "coaching";
      s.subTab = "school";
    },
  },
  "my-team": {
    hint: "Preview the athlete's 'My Team' monthly calendar and assigned varsity lifts.",
    setup: (s) => {
      s.screen = "coaching";
      s.subTab = "school";
    },
  },
  "team-session": {
    device: "desktop",
    hint: "Run a multi-athlete rack rotation on one shared weight-room tablet / desktop screen.",
    setup: (s) => {
      s.device = "desktop";
      s.screen = "coaching";
      s.subTab = "teamSession";
    },
  },
  "coach-checkins": {
    hint: "Inspect weekly 1–5 energy/soreness check-in forms scheduled every Sunday.",
    setup: (s) => {
      s.screen = "coaching";
      s.subTab = "checkins";
    },
  },
  "coach-checkin-trends": {
    hint: "Review body-weight trend (−0.4 kg/wk), check-in photos and flagged score drops.",
    setup: (s) => {
      s.screen = "coaching";
      s.subTab = "checkins";
    },
  },
  "coach-form-videos": {
    hint: "Switch playback speed (0.25× / 0.5× / 1×), tap timestamped cues or pin a new coaching note.",
    setup: (s) => {
      s.screen = "coaching";
      s.subTab = "video";
    },
  },
  "coach-roles": {
    hint: "Switch between Personal Trainer, Physio and School Coach views in Coaching.",
    setup: (s) => {
      s.screen = "coaching";
      s.subTab = "trainer";
    },
  },
  "coach-booking": {
    hint: "Manage 1-on-1 in-person and remote check-in session bookings.",
    setup: (s) => {
      s.screen = "coaching";
      s.subTab = "business";
    },
  },
  "coach-payments": {
    hint: "Inspect Stripe Connect coaching subscriptions and paid session packages.",
    setup: (s) => {
      s.screen = "coaching";
      s.subTab = "business";
    },
  },
  "coach-pages": {
    hint: "See how Coaching splits cleanly between 'My Coach' (for clients) and 'My Clients' (for coaches).",
    setup: (s) => {
      s.screen = "coaching";
      s.subTab = "trainer";
    },
  },
  "coach-sharing": {
    hint: "Toggle granular client privacy switches (workouts, body weight, readiness, 3D body shape).",
    setup: (s) => {
      s.screen = "coaching";
      s.subTab = "chat";
    },
  },
  "coach-chat-dock": {
    hint: "Preview quick status chips, coaching stickers and unread badge in the Coach Chat view.",
    setup: (s) => {
      s.screen = "coaching";
      s.subTab = "chat";
    },
  },
  "coach-voice-messages": {
    hint: "Play or record a 18 s voice note feedback clip right inside coach chat.",
    setup: (s) => {
      s.screen = "coaching";
      s.subTab = "chat";
    },
  },
  "coach-programs": {
    hint: "Build and assign multi-week coach programs from your routines.",
    setup: (s) => {
      s.screen = "coaching";
      s.subTab = "programs";
    },
  },
  "program-phases": {
    hint: "Inspect Accumulation → Intensification → Peak phases with coach RIR rules.",
    setup: (s) => {
      s.screen = "coaching";
      s.subTab = "programs";
    },
  },
  "client-program-copy": {
    hint: "Tweak Alex's personal copy of Day 2 (swap Back Squat for Hack Squat) without altering other clients.",
    setup: (s) => {
      s.screen = "coaching";
      s.subTab = "programs";
    },
  },
  "coach-program-today": {
    hint: "See the 'From your coach · Upper Build Day 2' card pinned right at the top of Today.",
    setup: (s) => {
      s.screen = "today";
      s.coachAssignedBanner = true;
    },
  },
  "program-in-order": {
    hint: "Notice 'Run days in order' keeps Day 3 waiting next even if you miss Wednesday.",
    setup: (s) => {
      s.screen = "today";
      s.coachAssignedBanner = true;
    },
  },
  "coach-calendar": {
    hint: "View scheduled workouts, check-ins and deload weeks on the coach calendar.",
    setup: (s) => {
      s.screen = "coaching";
      s.subTab = "programs";
    },
  },
  "coach-assign-program": {
    hint: "Assign an off-season strength block to the entire varsity team in one tap.",
    setup: (s) => {
      s.screen = "coaching";
      s.subTab = "school";
    },
  },
  "trainer-directory": {
    hint: "Preview your public Trainer Directory listing with specialties, city and verified client activity.",
    setup: (s) => {
      s.screen = "coaching";
      s.subTab = "business";
    },
  },
  "coach-reviews": {
    hint: "See verified 4.9★ client reviews (unlocked after 4+ weeks together, with 12/13 active in last 14 days).",
    setup: (s) => {
      s.screen = "coaching";
      s.subTab = "business";
    },
  },
  "program-pages": {
    hint: "Inspect public website program pages (/coach-programs/) with verified lifter ratings.",
    setup: (s) => {
      s.screen = "coaching";
      s.subTab = "business";
    },
  },
  "coach-plans": {
    hint: "Compare coach tiers scaling smoothly with your active client roster.",
    setup: (s) => {
      s.screen = "coaching";
      s.subTab = "business";
    },
  },

  // 9. Rewards
  awards: {
    hint: "Inspect Level 18 XP, 14-week streak shield and tiered Bronze → Platinum achievements.",
    setup: (s) => {
      s.screen = "awards";
      s.subTab = "overview";
    },
  },
  "earn-week-back": {
    hint: "Tap 'Earn the week back' to rescue a missed streak week by hitting an extra session.",
    setup: (s) => {
      s.screen = "awards";
      s.subTab = "overview";
    },
  },
  locker: {
    hint: "Equip earned themes (Forge, Glacier, Aurora, Royal) and Ember plate finishes live!",
    setup: (s) => {
      s.screen = "awards";
      s.subTab = "locker";
    },
  },
  seasons: {
    hint: "Claim Tier 15 on the Winter Iron training season track — no paid battle pass, earned purely by lifting.",
    setup: (s) => {
      s.screen = "awards";
      s.subTab = "season";
    },
  },
  "lift-mastery": {
    hint: "Check Bench Press Mastery (4★ → 5★) and features unlocked as you log your first workouts.",
    setup: (s) => {
      s.screen = "awards";
      s.subTab = "mastery";
    },
  },
  "lifter-skins": {
    hint: "Switch your 3D demo figure between Classic Hologram, Obsidian and Aurora skins.",
    setup: (s) => {
      s.screen = "awards";
      s.subTab = "locker";
    },
  },

  // 10. On your phone and wrist
  watch: {
    device: "watch",
    hint: "Switch between Wear OS, Apple Watch and Garmin, adjust weight and tap Log set on the wrist.",
    setup: (s) => {
      s.device = "watch";
      s.watchScreen = "set";
    },
  },
  "watch-today": {
    device: "watch",
    hint: "See Today's call ('Push · Upper Build') on the watch face complication / tile, then tap Start.",
    setup: (s) => {
      s.device = "watch";
      s.watchScreen = "face";
    },
  },
  "watch-celebrate": {
    device: "watch",
    hint: "Preview the wrist personal-best gold flash and Workout Done summary on the watch.",
    setup: (s) => {
      s.device = "watch";
      s.watchScreen = "celebrate";
    },
  },
  "watch-adjust": {
    device: "watch",
    hint: "Bump weight − / + on the wrist and answer 'How did it feel?' (Easy / Good / Hard) after the last set.",
    setup: (s) => {
      s.device = "watch";
      s.watchScreen = "rate";
    },
  },
  "machine-taken": {
    device: "watch",
    hint: "Tap 'Machine taken' on the watch to swap Bench Press for Dumbbell Bench Press in one tap.",
    setup: (s) => {
      s.device = "watch";
      s.watchScreen = "set";
    },
  },
  "watch-alone": {
    device: "watch",
    hint: "Run a complete Phone-Free workout carried on the watch and sync sets back when near your phone.",
    setup: (s) => {
      s.device = "watch";
      s.watchScreen = "alone";
    },
  },
  "watch-timer": {
    device: "watch",
    hint: "Start a 60 s Front Plank hold directly from the wrist with 3-2-1 and halfway haptic ticks.",
    setup: (s) => {
      s.device = "watch";
      s.watchScreen = "hold";
    },
  },
  widgets: {
    hint: "Preview Android & iOS home-screen widgets: Today's Call, Week Streak and Recovery Glance.",
    setup: (s) => {
      s.screen = "widgets";
    },
  },
  shortcuts: {
    hint: "Try Android Quick Settings tile, Siri / App Shortcuts ('Start workout', 'Log weigh-in') and manifest actions.",
    setup: (s) => {
      s.screen = "widgets";
    },
  },
  calendar: {
    hint: "See how Liftsmith fits today's workout into a 40-minute gap before your 18:30 calendar event.",
    setup: (s) => {
      s.screen = "settings";
      s.settingsSection = "calendar";
    },
  },
  reminders: {
    hint: "Configure smart workout reminders, rest-over alerts and streak protection nudges.",
    setup: (s) => {
      s.screen = "settings";
      s.settingsSection = "reminders";
    },
  },
  emails: {
    hint: "Inspect Getting Started daily tour, Sunday/1st recaps and Tuesday Weekly Tips switches.",
    setup: (s) => {
      s.screen = "settings";
      s.settingsSection = "reminders";
    },
  },
  cloud: {
    hint: "Explore Connected Apps: Health Connect, Apple Health, Oura (Live) and honest Coming Soon / Investigating status.",
    setup: (s) => {
      s.screen = "connections";
    },
  },
  "ai-assistant": {
    hint: "Review read-only Claude MCP connection with granular consent switches for training & readiness.",
    setup: (s) => {
      s.screen = "connections";
      s.subTab = "ai";
    },
  },
  "liftsmith-coach": {
    hint: "Ask Liftsmith Coach why today's volume changed or how to work around a tight lower back.",
    setup: (s) => {
      s.screen = "today";
      s.sheet = "coachAi";
    },
  },
  "health-save": {
    hint: "See finished workouts written back to Health Connect and Apple Health with active kcal and HR.",
    setup: (s) => {
      s.screen = "connections";
    },
  },
  "outside-workouts": {
    hint: "See runs, rides and rows imported from Apple Health / Health Connect factored into leg recovery.",
    setup: (s) => {
      s.screen = "connections";
    },
  },

  // 11. Your data
  offline: {
    hint: "Notice local-first IndexedDB storage: every set logs in 0 ms offline and syncs quietly later.",
    setup: (s) => {
      s.screen = "data";
    },
  },
  sync: {
    hint: "Inspect instant multi-device cursor sync across Android, iPhone and Web with Google / Apple / Email sign-in.",
    setup: (s) => {
      s.screen = "data";
    },
  },
  backup: {
    hint: "Export full JSON backups or clean CSV spreadsheets of every set, weigh-in and measurement.",
    setup: (s) => {
      s.screen = "data";
    },
  },
  import: {
    hint: "Preview 1-step CSV workout history import with automatic exercise matching and PR recalculation.",
    setup: (s) => {
      s.screen = "data";
      s.subTab = "import";
    },
  },
  importExtras: {
    hint: "See imported saved routines, body weight history, body fat % and tape measurements from CSV exports.",
    setup: (s) => {
      s.screen = "data";
      s.subTab = "import";
    },
  },
  "strength-standards": {
    hint: "Compare Bench Press (Top 18%) against anonymized lifters of your body weight, age and sex.",
    setup: (s) => {
      s.screen = "progress";
      s.subTab = "bests";
    },
  },
  community: {
    hint: "Vote on lifter feature ideas, follow the Planned / In Progress / Shipped roadmap and file bug reports.",
    setup: (s) => {
      s.screen = "community";
    },
  },
  whatsNew: {
    hint: "Open the in-app What's New sheet (New, Better, Fixed — app changes only).",
    setup: (s) => {
      s.screen = "settings";
      s.sheet = "whatsNew";
    },
  },
  "icon-badge": {
    hint: "See how unread Friends cheers and waiting Coach check-ins update the app icon count.",
    setup: (s) => {
      s.screen = "settings";
      s.settingsSection = "reminders";
    },
  },

  // 12. Look, feel and languages
  languages: {
    hint: "Switch among all 10 supported languages (EN, ES, FR, DE, IT, JA, PT-BR, KO, PL, TR).",
    setup: (s) => {
      s.screen = "settings";
      s.settingsSection = "look";
    },
  },
  "settings-search": {
    hint: "Type in 'Search settings' (e.g. 'plate', 'hand', 'rest') to jump straight to any control with an accent ring.",
    setup: (s) => {
      s.screen = "settings";
      s.settingsSection = "all";
      s.settingsQuery = "hand";
    },
  },
  appearance: {
    hint: "Toggle Dark and Light appearance inside the practice device — every token adapts cleanly.",
    setup: (s) => {
      s.screen = "settings";
      s.settingsSection = "look";
      s.theme = "light";
    },
  },
  a11y: {
    hint: "Test Text Size scaling, Colour-blind safe recovery patterns (dots & stripes) and More Contrast.",
    setup: (s) => {
      s.screen = "settings";
      s.settingsSection = "look";
      s.cvd = true;
    },
  },
  "one-hand": {
    hint: "Weight and rep bump buttons dock right beside 'Log set' under your thumb.",
    setup: (s) => {
      openWorkout(s, 0);
      s.oneHand = "right";
    },
  },
  "big-numbers": {
    hint: "Weight and reps scale large during a set while non-essential bars wait quietly until rest.",
    setup: (s) => {
      openWorkout(s, 0);
      s.bigNumbers = true;
    },
  },
  lean: {
    hint: "Toggle Lean mode, glassy pentatonic mallet sounds and haptic vibration preferences.",
    setup: (s) => {
      s.screen = "settings";
      s.settingsSection = "look";
      s.leanMode = true;
    },
  },
  "keep-it-simple": {
    hint: "Hide XP, levels, crates and streaks for a pure, distraction-free training log.",
    setup: (s) => {
      s.screen = "today";
      s.keepSimple = true;
    },
  },
  "lite-demos": {
    hint: "Enable Battery Saver for 3D figures (lower frame rate and crisp stills when battery is low).",
    setup: (s) => {
      s.screen = "settings";
      s.settingsSection = "look";
      s.liteDemos = true;
    },
  },
  desktop: {
    device: "desktop",
    hint: "Explore the widescreen Web App with persistent left sidebar, two-column cards and wide routine builder.",
    setup: (s) => {
      s.device = "desktop";
      s.screen = "today";
    },
  },
  "desk-keys": {
    device: "desktop",
    hint: "Use keyboard search (/) or press 'Log set (L)' on Desktop with the floating rest timer.",
    setup: (s) => {
      s.device = "desktop";
      openWorkout(s, 0);
      s.deskSearchOpen = true;
    },
  },
  "web-install": {
    device: "desktop",
    hint: "See PWA install shortcuts ('Start workout', 'Recovery map', 'Tools') for desktop & mobile browsers.",
    setup: (s) => {
      s.device = "desktop";
      s.screen = "settings";
    },
  },

  // 13. Labs
  "lab-rep-count": {
    hint: "Tap '+1 Rep' in the on-device MediaPipe Camera Lab to simulate pose-tracked automatic rep counting.",
    setup: (s) => {
      openWorkout(s, 0);
      s.sheet = "cameraLab";
    },
  },
  "lab-bar-speed": {
    hint: "Watch mean concentric bar speed (0.64 → 0.42 m/s) estimate proximity to failure live.",
    setup: (s) => {
      openWorkout(s, 0);
      s.sheet = "cameraLab";
    },
  },
  "lab-form": {
    hint: "Inspect real-time depth & elbow-flare form cues from on-device pose landmarks (video never saved).",
    setup: (s) => {
      openWorkout(s, 0);
      s.sheet = "cameraLab";
    },
  },
  "lab-speed-max": {
    hint: "See Today's estimated 1RM (106.5 kg) projected from warm-up bar velocity before heavy sets.",
    setup: (s) => {
      openWorkout(s, 0);
      s.sheet = "cameraLab";
    },
  },
  "lab-bar-path": {
    hint: "Inspect the green vertical bar-path trace replayed over your last set.",
    setup: (s) => {
      openWorkout(s, 0);
      s.sheet = "cameraLab";
    },
  },
  "lab-motion": {
    hint: "Preview phone IMU accelerometer rep counting in Labs.",
    setup: (s) => {
      s.screen = "labs";
    },
  },
  "lab-watch-reps": {
    device: "watch",
    hint: "See wrist IMU rep counting live on the practice watch during a set.",
    setup: (s) => {
      s.device = "watch";
      s.watchScreen = "set";
    },
  },
  "lab-hands-free": {
    hint: "Camera detects rack-out, counts reps and starts rest automatically when you re-rack.",
    setup: (s) => {
      openWorkout(s, 0);
      s.sheet = "cameraLab";
    },
  },
  "lab-watch-auto": {
    device: "watch",
    hint: "Wrist motion detects set start and rack-in for zero-tap watch logging.",
    setup: (s) => {
      s.device = "watch";
      s.watchScreen = "set";
    },
  },
  "lab-watch-speed": {
    device: "watch",
    hint: "See concentric wrist bar speed (0.56 m/s) displayed right on the watch face.",
    setup: (s) => {
      s.device = "watch";
      s.watchScreen = "set";
    },
  },
  "lab-voice": {
    hint: "Tap 'Say \"82.5 times 8\"' in Labs or on the workout screen to test hands-free voice logging.",
    setup: (s) => {
      s.screen = "labs";
      s.labVoiceLogged = true;
    },
  },
  "lab-volume": {
    hint: "Click phone volume-up hardware shortcut in Labs to log a set without touching glass with chalky hands.",
    setup: (s) => {
      s.screen = "labs";
    },
  },
  "lab-tempo": {
    hint: "Turn on the 3-1-1-0 audio/visual Tempo Coach pacer on the active set card.",
    setup: (s) => {
      openWorkout(s, 0);
      s.labTempoOn = true;
    },
  },
  "lab-hr-rest": {
    hint: "Heart-rate rest timer chimes as soon as BPM recovers below 118 bpm.",
    setup: (s) => {
      openWorkout(s, 0);
      s.workoutPhase = "rest";
      s.hrRestAuto = true;
      s.heartRate = 116;
    },
  },
  "lab-machines": {
    hint: "Inspect live Bluetooth FTMS watts (205 W), pace and distance from rowers, bikes and treadmills.",
    setup: (s) => {
      s.screen = "labs";
    },
  },
  "lab-scale": {
    hint: "Step onto a Bluetooth Weight Scale / Body Composition scale to auto-fill weigh-in and body fat %.",
    setup: (s) => {
      s.screen = "labs";
    },
  },
  "lab-sonos": {
    hint: "Control gym Sonos speakers — volume lifts automatically for heavy sets and softens during rest.",
    setup: (s) => {
      openWorkout(s, 0);
      s.sonosConnected = true;
    },
  },
};

export const SIM_CONNECTION_TARGETS: Record<string, SimJump> = {
  "health-connect": {
    hint: "Android Health Connect syncs sleep, HRV, weigh-ins, body fat, nutrition and completed workouts.",
    setup: (s) => {
      s.screen = "connections";
    },
  },
  "apple-health": {
    hint: "Apple Health syncs sleep, HRV, resting HR, weigh-ins, nutrition and completed workouts on iPhone.",
    setup: (s) => {
      s.screen = "connections";
    },
  },
  "samsung-health": {
    hint: "Samsung Health reaches Liftsmith seamlessly through Android Health Connect.",
    setup: (s) => {
      s.screen = "connections";
    },
  },
  "health-devices": {
    hint: "Smart scales, Hume Body Pod, Fitbit and Garmin readings flow in via Health Connect / Apple Health.",
    setup: (s) => {
      s.screen = "connections";
    },
  },
  "wear-os": {
    device: "watch",
    hint: "Try the Wear OS watch app: tile, complication, crown weight adjust, Machine taken and phone-free sets.",
    setup: (s) => {
      s.device = "watch";
      s.watchBrand = "wear";
      s.watchScreen = "set";
    },
  },
  "apple-watch": {
    device: "watch",
    hint: "Try the Apple Watch app: Digital Crown adjust, heart rate, hold timer and PR celebrations.",
    setup: (s) => {
      s.device = "watch";
      s.watchBrand = "apple";
      s.watchScreen = "set";
    },
  },
  garmin: {
    device: "watch",
    hint: "Preview the Garmin Connect IQ watch app (Coming soon — awaiting store listing): UP/DOWN buttons & glance.",
    setup: (s) => {
      s.device = "watch";
      s.watchBrand = "garmin";
      s.watchScreen = "set";
    },
  },
  "hr-strap": {
    hint: "Standard BLE Heart Rate straps stream live BPM and zones to Android, iPhone and Chrome.",
    setup: (s) => {
      openWorkout(s, 0);
      s.heartRate = 146;
    },
  },
  scale: {
    hint: "Standard Bluetooth Weight Scale & Body Composition scales auto-fill weigh-ins in Labs.",
    setup: (s) => {
      s.screen = "labs";
    },
  },
  machines: {
    hint: "Bluetooth FTMS rowers, bikes, treadmills and ski ergs stream live watts and distance in Labs.",
    setup: (s) => {
      s.screen = "labs";
    },
  },
  oura: {
    hint: "Oura Cloud (Live) brings nightly sleep, HRV, resting HR and steps into Today's readiness call.",
    setup: (s) => {
      s.screen = "connections";
    },
  },
  strava: {
    hint: "Honest status: marked 'Investigating' while awaiting partner API approval.",
    setup: (s) => {
      s.screen = "connections";
    },
  },
  "garmin-connect": {
    hint: "Honest status: marked 'Investigating' for direct cloud API (Garmin data via Health apps works today).",
    setup: (s) => {
      s.screen = "connections";
    },
  },
  whoop: {
    hint: "Honest status: marked 'Investigating' while evaluating partner approval.",
    setup: (s) => {
      s.screen = "connections";
    },
  },
  withings: {
    hint: "Honest status: marked 'Investigating' for direct cloud sync (Health Connect / Apple Health works today).",
    setup: (s) => {
      s.screen = "connections";
    },
  },
  polar: {
    hint: "Honest status: marked 'Investigating' for Nightly Recharge cloud sync (BLE straps work today).",
    setup: (s) => {
      s.screen = "connections";
    },
  },
  concept2: {
    hint: "Honest status: marked 'Investigating' for Logbook cloud sync (PM5 Bluetooth FTMS works in Labs).",
    setup: (s) => {
      s.screen = "connections";
    },
  },
  "music-apps": {
    hint: "Control Spotify, YouTube Music and active media sessions right from Today and the workout screen.",
    setup: (s) => {
      openWorkout(s, 0);
      s.musicPlaying = true;
    },
  },
  "apple-music": {
    hint: "Control Apple Music playback and track skip without leaving your active set.",
    setup: (s) => {
      openWorkout(s, 0);
      s.musicPlaying = true;
    },
  },
  sonos: {
    hint: "Control gym Sonos rooms in Labs with automatic set/rest volume dynamics.",
    setup: (s) => {
      openWorkout(s, 0);
      s.sonosConnected = true;
    },
  },
  claude: {
    hint: "Connect Claude (web, desktop, mobile) via Liftsmith's read-only MCP server with per-category permissions.",
    setup: (s) => {
      s.screen = "connections";
      s.subTab = "ai";
    },
  },
  calendar: {
    hint: "Sync planned workout days to Google, iCloud or Outlook phone calendars and fit around busy blocks.",
    setup: (s) => {
      s.screen = "settings";
      s.settingsSection = "calendar";
    },
  },
  ics: {
    hint: "Download standard .ics calendar schedules directly from the web app.",
    setup: (s) => {
      s.screen = "settings";
      s.settingsSection = "calendar";
    },
  },
  import: {
    hint: "Import CSV exports with workouts, routines, body weight and tape measurements in seconds.",
    setup: (s) => {
      s.screen = "data";
      s.subTab = "import";
    },
  },
};
