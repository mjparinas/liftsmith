// Guided interactive lessons for the Liftsmith Learning Lab (/simulator/).
// Every step points at a real interactive control via `data-sim-t="<target>"` inside the practice device.
// Visiting /simulator/#create or /simulator/#lesson-create opens Lesson 02 ("Create a routine & superset").

import type { SimDevice, SimState } from "./state";

export interface SimLessonStep {
  target: string;
  action: "Tap" | "Adjust" | "Inspect";
  title: string;
  say: string;
}

export interface SimLesson {
  id: string;
  num: string;
  title: string;
  subtitle: string;
  mins: number;
  device: SimDevice;
  start: (s: SimState) => void;
  steps: SimLessonStep[];
}

export const SIM_LESSONS: readonly SimLesson[] = [
  {
    id: "workout",
    num: "01",
    title: "Log an adaptive workout",
    subtitle: "From Today's readiness call to plate math, rest timer and an earned crate.",
    mins: 2,
    device: "phone",
    start: (s) => {
      s.screen = "today";
    },
    steps: [
      {
        target: "today-call",
        action: "Tap",
        title: "Check why Today says Push",
        say: "Every recommendation says why. Tap Today's call to see the sleep, HRV and muscle freshness signals behind it.",
      },
      {
        target: "sheet-close",
        action: "Tap",
        title: "Close the readiness breakdown",
        say: "You can always override the call with how you feel. Close the sheet to review your planned lifts.",
      },
      {
        target: "start-workout",
        action: "Tap",
        title: "Start today's workout",
        say: "Each exercise already has its sets, weight, reps and plain-words reason worked out. Tap Start workout.",
      },
      {
        target: "bump-weight-up",
        action: "Adjust",
        title: "Bump the bar +2.5 kg (+5 lb)",
        say: "No typing needed in the gym. Tap + on weight and watch the PlateBar diagram recalculate each side of the bar.",
      },
      {
        target: "log-set",
        action: "Tap",
        title: "Log Set 1 in one tap",
        say: "Tap Log set. Particles burst, the rest countdown starts automatically and Set 2 is already pre-filled.",
      },
      {
        target: "open-lockscreen",
        action: "Inspect",
        title: "Preview the lock-screen timer",
        say: "Tap Lock screen to see the Android ongoing Live Update / iOS Live Activity — Log set and +30 s work even with the app closed.",
      },
      {
        target: "sheet-close",
        action: "Tap",
        title: "Return to the workout",
        say: "Close the lock-screen preview.",
      },
      {
        target: "finish-workout",
        action: "Tap",
        title: "Finish & save the session",
        say: "Tap Finish to see your personal best summary, next session's recommended weight and an earned reward crate.",
      },
    ],
  },
  {
    id: "create",
    num: "02",
    title: "Create a routine & superset",
    subtitle: "Build your own routine, pair an A1/A2 superset, add warm-ups and print a 1-page PDF.",
    mins: 2,
    device: "phone",
    start: (s) => {
      s.screen = "today";
    },
    steps: [
      {
        target: "open-programs",
        action: "Tap",
        title: "Open Programs & Routines",
        say: "Tap Programs & Routines on Today to browse ~200 Official Plans or build your own.",
      },
      {
        target: "programs-tab-builder",
        action: "Tap",
        title: "Switch to Routine Builder",
        say: "Tap Build routine to open the custom routine editor.",
      },
      {
        target: "builder-add-lat",
        action: "Tap",
        title: "Add Lat Pulldown from the library",
        say: "Tap + Lat Pulldown to add a vertical pull filtered to your gym's equipment.",
      },
      {
        target: "builder-toggle-superset",
        action: "Tap",
        title: "Toggle A1 / A2 antagonist pairing",
        say: "Pair non-competing lifts (Bench Press + Barbell Row) into a superset with shorter rests between rounds.",
      },
      {
        target: "builder-print",
        action: "Inspect",
        title: "Preview the 1-page printable sheet",
        say: "Tap Print 1-page PDF to preview the scaled gym clipboard sheet with your next weights, 4 write-in columns and QR link.",
      },
      {
        target: "sheet-close",
        action: "Tap",
        title: "Close the print preview",
        say: "Close the print sheet to return to your routine.",
      },
      {
        target: "builder-start-routine",
        action: "Tap",
        title: "Load routine into Today",
        say: "Tap Use this routine today — Liftsmith fills in every starting weight and plate loading automatically.",
      },
    ],
  },
  {
    id: "recovery",
    num: "03",
    title: "3D recovery map & Health twin",
    subtitle: "Inspect muscle freshness with colour-blind patterns, Fitness Age and published fitness tests.",
    mins: 2,
    device: "phone",
    start: (s) => {
      s.screen = "today";
    },
    steps: [
      {
        target: "nav-body",
        action: "Tap",
        title: "Open the Body tab",
        say: "Tap Body in the bottom navigation bar to view your front-and-back muscle recovery map.",
      },
      {
        target: "muscle-quads",
        action: "Tap",
        title: "Tap Quads on the body map",
        say: "Quads show diagonal stripes (28% Fatigued from yesterday's squats) so colour is never the only cue.",
      },
      {
        target: "body-tab-health",
        action: "Tap",
        title: "Switch to Health twin",
        say: "Tap Health to see weigh-ins, body fat, 'Shape the figure like me' and your Fitness Age (31 vs 36 actual).",
      },
      {
        target: "bump-bw-up",
        action: "Adjust",
        title: "Log a quick weigh-in bump",
        say: "Tap + on body weight — BumpFields step by 0.1 kg (0.2 lb) and sync with smart scales via Health Connect & Apple Health.",
      },
      {
        target: "open-fit-test",
        action: "Tap",
        title: "Open the Dead Hang fitness test",
        say: "Tap Dead Hang to see the built-in timer and coloured study reference bar for your age and sex.",
      },
      {
        target: "sheet-close",
        action: "Tap",
        title: "Done with Health twin",
        say: "Close the fitness test sheet.",
      },
    ],
  },
  {
    id: "progress",
    num: "04",
    title: "Coach's notes & Plateau Detective",
    subtitle: "Action-oriented insights instead of vanity charts — diagnose a stall and fix it in one tap.",
    mins: 2,
    device: "phone",
    start: (s) => {
      s.screen = "progress";
      s.subTab = "overview";
    },
    steps: [
      {
        target: "fix-plateau",
        action: "Tap",
        title: "Run Plateau Detective's 3-week fix",
        say: "Bench Press hasn't hit a new best in 3 weeks. Tap Run 3-week wave fix to rotate rep ranges and add pause work.",
      },
      {
        target: "prioritize-delts",
        action: "Tap",
        title: "Make Side Delts a priority",
        say: "Side delts were short of their weekly target two weeks running. Tap Prioritize side delts so future plans slot them first.",
      },
      {
        target: "progress-tab-bests",
        action: "Tap",
        title: "Check Personal Bests & Standards",
        say: "Tap Bests to see estimated 1RMs, real-lifter strength percentiles and subtle single-stat share buttons.",
      },
      {
        target: "open-recap",
        action: "Tap",
        title: "Open Monthly Recap",
        say: "Tap Monthly recap to see how your consistency, top lifts and muscle balance came together.",
      },
      {
        target: "open-forged",
        action: "Tap",
        title: "Open your Forged Year Story",
        say: "Tap Forged year story for your annual strength highlight reel and playful tonnage comparisons.",
      },
    ],
  },
  {
    id: "gym",
    num: "05",
    title: "Gyms, broken machines & Injury mode",
    subtitle: "Switch gyms, report broken equipment, see What to Buy Next and route around a sore shoulder.",
    mins: 2,
    device: "phone",
    start: (s) => {
      s.screen = "today";
    },
    steps: [
      {
        target: "today-gym-chip",
        action: "Tap",
        title: "Tap Today's gym chip",
        say: "Gyms live one tap behind Today's gym chip (and switch automatically by GPS when you walk in).",
      },
      {
        target: "pick-gym-garage",
        action: "Tap",
        title: "Switch to Home Garage Gym",
        say: "Tap Home Garage Gym — bumper plates turn on and 'What to buy next' recommends the single highest-impact upgrade.",
      },
      {
        target: "gyms-tab-injury",
        action: "Tap",
        title: "Open Injury & Rehab mode",
        say: "Tap Injury & Rehab to mark a joint or muscle that needs protection.",
      },
      {
        target: "toggle-shoulder-injury",
        action: "Tap",
        title: "Mark Left Shoulder sensitive",
        say: "Turn on Left Shoulder protection. Overhead pressing is replaced automatically while pain-free pulls continue.",
      },
      {
        target: "nav-today",
        action: "Tap",
        title: "Return to Today's adapted plan",
        say: "Tap Today — Overhead Press has swapped to Single-Arm Landmine Press with a clear plain-words reason.",
      },
    ],
  },
  {
    id: "watch",
    num: "06",
    title: "Train from your wrist & Machine taken",
    subtitle: "Wear OS, Apple Watch and Garmin controls: watch face call, wrist swaps, plank timer and PRs.",
    mins: 2,
    device: "watch",
    start: (s) => {
      s.device = "watch";
      s.watchScreen = "face";
    },
    steps: [
      {
        target: "watch-complication",
        action: "Tap",
        title: "Tap Today's Call on the watch face",
        say: "Complications, Wear OS tiles and Garmin glances show Today's readiness call right on your wrist. Tap to open.",
      },
      {
        target: "watch-weight-up",
        action: "Adjust",
        title: "Adjust weight on the wrist",
        say: "Use the Digital Crown, rotating bezel or + button to bump the bar +2.5 kg without touching your phone.",
      },
      {
        target: "watch-machine-taken",
        action: "Tap",
        title: "Bench taken? Swap in one tap",
        say: "Tap Machine taken — the watch swaps Barbell Bench Press for Dumbbell Bench Press with matched weight and why.",
      },
      {
        target: "watch-log-set",
        action: "Tap",
        title: "Log set & start synced rest",
        say: "Tap Log set. Watch and phone rest clocks turn over on the exact same second boundary.",
      },
      {
        target: "watch-open-hold",
        action: "Tap",
        title: "Try a Plank hold timer on wrist",
        say: "Tap Hold timer to see wrist-started plank countdowns with 3-2-1 and halfway haptic taps.",
      },
      {
        target: "watch-log-hold",
        action: "Tap",
        title: "Log the timed set & celebrate",
        say: "Tap Log hold to save the seconds held and trigger the wrist personal-best celebration.",
      },
    ],
  },
  {
    id: "midworkout",
    num: "07",
    title: "3D How-to, drop sets & mid-set adapting",
    subtitle: "Check 3D form cues, switch to a drop set and see Set 3 adapt from your effort rating.",
    mins: 2,
    device: "phone",
    start: (s) => {
      s.screen = "workout";
      s.exIndex = 0;
      s.setIndex = 1;
    },
    steps: [
      {
        target: "open-demo",
        action: "Tap",
        title: "Open 3D How-to & Common Mistakes",
        say: "One 'How to ›' card opens the 3D figure (always playing smoothly, no clutter) plus common mistakes and fixes.",
      },
      {
        target: "sheet-close",
        action: "Tap",
        title: "Back to your set",
        say: "Close the 3D guide.",
      },
      {
        target: "set-type-drop",
        action: "Tap",
        title: "Mark as a Drop Set",
        say: "Tap Drop set to strip ~20% off the bar immediately for back-to-back mechanical tension.",
      },
      {
        target: "rate-effort-hard",
        action: "Tap",
        title: "Rate effort '0 RIR · Max'",
        say: "Tell Liftsmith that set took everything. Watch the next set step lighter automatically with a short why.",
      },
      {
        target: "log-set",
        action: "Tap",
        title: "Log the adapted set",
        say: "Tap Log set to move smoothly into rest with live heart rate recovery.",
      },
    ],
  },
  {
    id: "friends",
    num: "08",
    title: "Friends, live cheers & gym clubs",
    subtitle: "Send a live cheer mid-workout, check in at the gym, chat in your club and earn Pro by inviting.",
    mins: 2,
    device: "phone",
    start: (s) => {
      s.screen = "friends";
      s.subTab = "feed";
    },
    steps: [
      {
        target: "cheer-maya",
        action: "Tap",
        title: "Send Maya a live cheer",
        say: "Maya is squatting right now. Tap Cheer — a gentle celebration floats up the edge of her workout screen.",
      },
      {
        target: "gym-checkin",
        action: "Tap",
        title: "Check in at Ironworks Downtown",
        say: "Tap Check in so training partners in your club see you're on the floor.",
      },
      {
        target: "friends-tab-club",
        action: "Tap",
        title: "Open Northside Barbell Club",
        say: "Tap Club to see group chat (with GIFs), leaderboards and upcoming crew workouts.",
      },
      {
        target: "join-crew",
        action: "Tap",
        title: "Join Saturday's Crew Session",
        say: "Tap Join crew for Saturday 10:00 — everyone trains together and shares a combined session recap.",
      },
      {
        target: "friends-tab-invite",
        action: "Tap",
        title: "Check your Invite Loop rewards",
        say: "Every shared card carries your invite link. When an invited friend logs 3 workouts, both of you earn a month of Pro.",
      },
    ],
  },
  {
    id: "coaching",
    num: "09",
    title: "Coaching, form videos & physio rehab",
    subtitle: "Pin timestamped cues on a client's squat video, advance pain-gated rehab and run school teams.",
    mins: 3,
    device: "phone",
    start: (s) => {
      s.screen = "coaching";
      s.subTab = "trainer";
    },
    steps: [
      {
        target: "coach-tab-video",
        action: "Tap",
        title: "Open Alex's Squat Form Video",
        say: "Videos upload straight to a private store and play via 1-hour signed links. Tap Form video.",
      },
      {
        target: "video-speed-quarter",
        action: "Tap",
        title: "Slow playback to 0.25×",
        say: "Tap 0.25× to inspect bar path and knee tracking frame by frame out of the bottom.",
      },
      {
        target: "video-pin-cue",
        action: "Tap",
        title: "Pin a timestamped note at 0:11",
        say: "Tap + Pin note at 0:11 — Alex can tap that timestamp to jump straight to the exact moment and reply.",
      },
      {
        target: "coach-tab-physio",
        action: "Tap",
        title: "Switch to Physio Rehab protocols",
        say: "Tap Physio to inspect Priya's 3-phase patellar tendon return-to-lifting protocol.",
      },
      {
        target: "rehab-advance-phase",
        action: "Tap",
        title: "Advance Phase 2 → Phase 3",
        say: "Next-day pain stayed ≤ 2/10 for three sessions. Tap Advance to Phase 3 to unlock progressive barbell squats.",
      },
      {
        target: "coach-tab-school",
        action: "Tap",
        title: "View free High School Team roster",
        say: "High school coaches and varsity athletes get team programming and tablet rack sessions free.",
      },
    ],
  },
  {
    id: "awards",
    num: "10",
    title: "Seasons, Lift Mastery & the Locker",
    subtitle: "Claim Winter Iron season drops, earn a missed streak week back and recolour the app.",
    mins: 2,
    device: "phone",
    start: (s) => {
      s.screen = "awards";
      s.subTab = "overview";
    },
    steps: [
      {
        target: "earn-week-back",
        action: "Tap",
        title: "Rescue a missed week",
        say: "Life happens. Tap Earn the week back to see how one extra session restores a broken streak without guilt.",
      },
      {
        target: "awards-tab-season",
        action: "Tap",
        title: "Open Winter Iron Season",
        say: "Tap Season to view the seasonal XP track and limited plate finishes.",
      },
      {
        target: "claim-season-tier",
        action: "Tap",
        title: "Claim Tier 15 Ember Plates",
        say: "Tap Claim reward to unlock the glowing Ember plate rim finish.",
      },
      {
        target: "awards-tab-locker",
        action: "Tap",
        title: "Open the Cosmetics Locker",
        say: "Tap Locker to equip earned themes, plate finishes, 3D lifter skins and custom app icons.",
      },
      {
        target: "equip-theme-forge",
        action: "Tap",
        title: "Equip the Forge theme",
        say: "Tap Forge — watch the entire practice device recolour its accent gradient immediately.",
      },
    ],
  },
  {
    id: "labs",
    num: "11",
    title: "Labs: Camera reps, Bar speed & Sonos",
    subtitle: "Try on-device MediaPipe pose rep counting, velocity-based 1RM, bar path and smart speakers.",
    mins: 2,
    device: "phone",
    start: (s) => {
      s.screen = "labs";
    },
    steps: [
      {
        target: "open-camera-lab",
        action: "Tap",
        title: "Launch Camera Rep & Velocity Lab",
        say: "Models run 100% on-device from self-hosted MediaPipe files — no video ever leaves your phone. Tap Try Camera Lab.",
      },
      {
        target: "camera-sim-rep",
        action: "Tap",
        title: "Simulate a tracked rep",
        say: "Tap +1 Tracked rep to watch rep count increment, bar speed update in m/s and the green bar-path trace draw.",
      },
      {
        target: "sheet-close",
        action: "Tap",
        title: "Close the camera overlay",
        say: "Close the Camera Lab sheet to return to Labs.",
      },
      {
        target: "lab-test-voice",
        action: "Tap",
        title: "Test Voice Set Logging",
        say: "Chalk on your hands? Tap Say '82.5 times 8' to log weight and reps hands-free.",
      },
      {
        target: "lab-open-sonos",
        action: "Tap",
        title: "Try Sonos workout dynamics",
        say: "Tap Open workout with Sonos — speaker volume lifts automatically when a heavy set starts and dips for rest.",
      },
    ],
  },
  {
    id: "desktop",
    num: "12",
    title: "Desktop web app & accessibility",
    subtitle: "Explore the widescreen sidebar layout, keyboard shortcuts, Light mode and One-handed dock.",
    mins: 2,
    device: "desktop",
    start: (s) => {
      s.device = "desktop";
      s.screen = "today";
    },
    steps: [
      {
        target: "desk-nav-programs",
        action: "Tap",
        title: "Use the widescreen Desktop sidebar",
        say: "On a wide screen with a pointer, Liftsmith swaps the bottom tab bar for a persistent left sidebar. Click Programs.",
      },
      {
        target: "programs-tab-builder",
        action: "Tap",
        title: "Open wide two-pane Routine Builder",
        say: "Click Build routine to see the routine and exercise picker side by side.",
      },
      {
        target: "desk-nav-settings",
        action: "Tap",
        title: "Open Settings in the sidebar",
        say: "Click Settings at the foot of the sidebar.",
      },
      {
        target: "toggle-light-mode",
        action: "Tap",
        title: "Switch Appearance to Light",
        say: "Click Light — every token flips to high-contrast light mode tested to WCAG 2.2 AA.",
      },
      {
        target: "enable-one-hand",
        action: "Tap",
        title: "Try One-Handed + Big Numbers workout",
        say: "Click Try One-handed workout to see oversized mid-set numbers and thumb-docked − / + steppers.",
      },
    ],
  },
];
