// The weekly tips emails (Melvin, 2026-11-15: "a series of emails that we can send out on a weekly basis, that doesn't
// already duplicate the 8 days of getting started emails"; docs/decisions/weekly-emails.md). One email a week after
// Getting started, each about one thing the app does, with the real screen in the reader's language. This is the
// order they go out in; the words are in ./text/<lang>.ts under the same ids.
//
// Keep it current (AGENTS.md, Email): a change that ships a brand-new feature appends an email for it here and in
// every text file, marked `fresh` with the day it shipped, so it goes out next to everyone already past Getting
// started. `weekly.test.ts` fails when a language is missing an email or a line.

/** Who an email is for. Lifters is everyone; the others only go to accounts in that role (remindersDb.ts roles). */
export type Audience = "lifter" | "coach" | "physio" | "school" | "gym";
export type Role = Exclude<Audience, "lifter">;

/** What it's about: free, Pro, free with a Pro part, or a Labs experiment (Labs is Pro). */
export type Tier = "free" | "pro" | "both" | "lab";

export interface WeeklyEmail {
  id: string;
  audience: Audience;
  tier: Tier;
  /** The screen the button opens (an app route, with its argument). */
  route: string;
  /** A "Did you know" round-up of lesser-known settings, rather than one feature. */
  roundup?: boolean;
  /** Not sent to accounts in these roles (a lifter email that would only repeat what they already do). */
  notFor?: Role[];
  /** Waits until this admin flag is on (coach plans aren't on sale yet; the Wear OS app waits for Google Play). */
  needsFlag?: "coachPlans" | "wearOnPlay";
  /** Skipped for anyone who got this Getting started email (its send key): it already told them. */
  coveredBy?: string;
  /**
   * The picture isn't an app screen from weekly-email-shots.mjs but made by its own script (`watch`: email-watch.mjs;
   * `print`: a printed program sheet, program-pdfs.mjs --email).
   */
  art?: "watch" | "print";
  /** A brand-new feature (the day it shipped, ISO): sent next to everyone already past Getting started. */
  fresh?: string;
  /** No Pro line at the end (coach plans, which have prices of their own). */
  plain?: boolean;
  /** False when the screen can't be shown without someone's account (coaching, Friends): the email goes without one. */
  shot?: false;
  /** Not sent to accounts whose synced profile says male (Your stats): pregnancy and postpartum mode. */
  notMale?: true;
}

const L = (id: string, tier: Tier, route: string, more: Partial<WeeklyEmail> = {}): WeeklyEmail => ({
  id,
  audience: "lifter",
  tier,
  route,
  ...more,
});
const D = (id: string, route: string): WeeklyEmail => ({ id, audience: "lifter", tier: "free", route, roundup: true });
const R = (id: string, audience: Role, tier: Tier, route: string, more: Partial<WeeklyEmail> = {}): WeeklyEmail => ({
  id,
  audience,
  tier,
  route,
  ...more,
});

export const WEEKLY: WeeklyEmail[] = [
  L("gym-setup", "free", "gym"),
  L("import", "free", "settings/data"),
  R("coach-clients", "coach", "pro", "trainer", { shot: false }),
  L("likes", "free", "training"),
  L("todays-call", "both", "today"),
  R("gym-page", "gym", "free", "gym", { shot: false }),
  L("short-on-time", "both", "today"),
  L("adaptive", "both", "today"),
  L("friends-feed", "free", "friends", { shot: false }),
  D("dyk-workout", "settings/workout"),
  R("physio-rehab", "physio", "pro", "trainer", { shot: false }),
  L("classic-programs", "free", "programs"),
  L("warm-up", "free", "stretch"),
  R("school-teams", "school", "free", "trainer", { shot: false }),
  L("health-apps", "free", "health"),
  L("library", "free", "exercises"),
  R("coach-chat", "coach", "pro", "trainer/messages", { shot: false }),
  L("calculators-lifting", "free", "tools/onerm"),
  L("blocks", "pro", "settings/training"),
  L("training-now", "free", "friends", { shot: false }),
  D("dyk-plan", "training"),
  R("gym-staff", "gym", "free", "gym", { shot: false }),
  L("injury", "free", "injuries"),
  L("body", "both", "photos"),
  R("coach-business", "coach", "pro", "trainer/schedule", { shot: false }),
  L("gym-finder", "free", "gym"),
  L("heart-rate", "free", "connections"),
  L("plateau", "pro", "stats"),
  L("routines", "free", "programs"),
  D("dyk-battery", "settings/look"),
  R("coach-nutrition", "coach", "pro", "trainer", { shot: false }),
  // The Wear OS app on Google Play (Melvin, 2026-11-26): once the `wearOnPlay` flag is on, sent next to everyone past
  // Getting started who didn't get its watch step, with the watch app's own screens (scripts/email-watch.mjs).
  L("watches", "free", "connections", { fresh: "2026-11-26", needsFlag: "wearOnPlay", coveredBy: "tour:watch", art: "watch" }),
  L("challenges", "free", "friends", { shot: false }),
  L("labs-camera", "lab", "settings/labs"),
  L("calculators-body", "free", "tools/tdee"),
  R("coach-directory", "coach", "pro", "trainer/setup", { shot: false }),
  L("food", "free", "health"),
  L("why-pro", "pro", "pro"),
  L("history", "free", "stats"),
  D("dyk-yours", "settings/look"),
  L("cardio", "both", "today"),
  L("more-programs", "free", "programs"),
  L("gym-pages", "free", "gym", { shot: false }),
  R("coach-plans", "coach", "pro", "trainer/plan", { needsFlag: "coachPlans", plain: true, shot: false }),
  L("stats", "both", "stats"),
  L("labs-coach", "lab", "settings/labs"),
  L("health-twin", "free", "health"),
  L("outside-app", "free", "settings/reminders"),
  D("dyk-privacy", "settings/data"),
  L("invite", "free", "friends", { shot: false }),
  L("splits", "pro", "settings/training"),
  L("set-types", "free", "training"),
  L("find-coach", "free", "trainer", { notFor: ["coach", "physio", "school"], shot: false }),
  L("labs-hands-off", "lab", "settings/labs"),
  L("rest", "free", "settings/workout"),
  L("goal-planner", "pro", "stats"),
  D("dyk-fun", "achievements"),
  L("profile", "free", "friends", { shot: false }),
  L("labs-gear", "lab", "settings/labs"),
  L("celebrate", "free", "recap"),
  L("make-it-yours", "free", "settings/look"),
  L("accessibility", "free", "settings/accessibility"),
  L("desktop", "free", "today"),
  L("your-data", "free", "settings/data"),
  D("dyk-help", "settings"),
  L("body-3d", "both", "health"),
  L("travel", "free", "gym"),
  L("anniversary", "free", "stats"),
  L("whats-new", "free", "today"),
  // New features, in the order they shipped (sent before the queue above to everyone already in the series).
  R("coach-dock", "coach", "pro", "trainer/messages", { fresh: "2026-11-15", shot: false }),
  // New, 2026-11-15: ratings and reviews from clients (docs/decisions/coach-reviews.md).
  R("coach-reviews", "coach", "pro", "trainer/setup", { fresh: "2026-11-15", shot: false }),
  // New, 2026-11-15: the This week and Recovery home-screen widgets (docs/decisions/voice-and-system-shortcuts.md).
  L("widgets", "free", "muscles", { fresh: "2026-11-15" }),
  // New, 2026-11-15: coaches share and sell programs (docs/decisions/coach-programs.md).
  R("coach-programs", "coach", "pro", "trainer/programs", { fresh: "2026-11-15", shot: false }),
  // New, 2026-11-16: share cards when you take a screenshot, and an invite in every link (docs/decisions/sharing.md).
  L("screenshot-share", "free", "stats", { fresh: "2026-11-16" }),
  // New, 2026-11-16: common mistakes and their fixes on every exercise (docs/decisions/form-cues.md).
  L("form-cues", "free", "exercise/back-squat", { fresh: "2026-11-16" }),
  // New, 2026-11-17: automatic supersets and the other adaptive workout options (docs/decisions/adaptive-options.md).
  L("auto-supersets", "free", "settings/training", { fresh: "2026-11-17" }),
  // New, 2026-11-17: club chat and crew sessions (docs/decisions/friends.md "Club chat and crew sessions").
  L("club-chat", "free", "friends", { fresh: "2026-11-17", shot: false }),
  // New, 2026-11-17: the Liftsmith community: ideas, bugs, votes and the roadmap (docs/decisions/community.md).
  L("community", "free", "community", { fresh: "2026-11-17", shot: false }),
  // New, 2026-11-17: weight and photo questions, repeats every 1, 2 or 4 weeks and trends on check-in forms
  // (docs/decisions/trainer-mode.md "Check-in forms and questionnaires").
  R("coach-checkin-trends", "coach", "pro", "trainer/checkins", { fresh: "2026-11-17", shot: false }),
  // New, 2026-11-17: training seasons (docs/decisions/seasons.md).
  L("seasons", "both", "season", { fresh: "2026-11-17" }),
  // New, 2026-11-17: class schedules on gym pages (docs/decisions/gyms.md "Class schedules").
  R("gym-classes", "gym", "free", "gym", { fresh: "2026-11-17", shot: false }),
  // New, 2026-11-17: rehab protocols in three phases, moved by a pain rule (docs/decisions/trainer-mode.md).
  R("physio-protocols", "physio", "pro", "trainer", { fresh: "2026-11-17", shot: false }),
  // New, 2026-11-19: open now in the gym finder, with an Open now filter (docs/decisions/gyms.md "Open now").
  L("gym-open-now", "free", "gym", { fresh: "2026-11-19", shot: false }),
  // New, 2026-11-19: workouts from other apps count in recovery and the plan (docs/decisions/outside-workouts.md).
  L("outside-workouts", "free", "muscles", { fresh: "2026-11-19" }),
  // New, 2026-11-19: form video check-ins, with notes pinned to moments in the video (docs/decisions/trainer-mode.md
  // "Form videos").
  R("coach-form-videos", "coach", "pro", "trainer/clients", { fresh: "2026-11-19", shot: false }),
  // New, 2026-11-19: the public routine library (docs/decisions/routine-library.md).
  L("routine-library", "free", "library", { fresh: "2026-11-19", shot: false }),
  // New, 2026-11-19: team sessions on one tablet for school coaches (docs/decisions/school-teams.md "Team sessions").
  R("team-session", "school", "free", "trainer/teams", { fresh: "2026-11-19", shot: false }),
  // New, 2026-11-19: every location of a gym chain, with its shared logo (docs/decisions/gyms.md "Gym chains").
  L("gym-chains", "free", "gym", { fresh: "2026-11-19", shot: false }),
  // New, 2026-11-19: pregnancy and postpartum mode (docs/decisions/pregnancy.md). Not to accounts that say male.
  L("pregnancy", "free", "settings/body", { fresh: "2026-11-19", notMale: true }),
  // New, 2026-11-19: insights for gym owners (docs/decisions/gyms.md "Owner insights").
  R("gym-insights", "gym", "free", "gym", { fresh: "2026-11-19", shot: false }),
  // New, 2026-11-22: gentle rehab without a physio (Injuries and a coach's note).
  L("rehab-self", "free", "injuries", { fresh: "2026-11-22" }),
  // New, 2026-11-22: physios set reps or seconds and a cue on a rehab routine (docs/decisions/trainer-mode.md).
  R("rehab-shape", "physio", "pro", "trainer", { fresh: "2026-11-22", shot: false }),
  // New, 2026-11-22: club leaders earn Pro while the club keeps training (docs/decisions/growth.md "Campus clubs").
  L("campus-clubs", "free", "friends", { fresh: "2026-11-22", shot: false }),
  // New, 2026-11-23: Amy voice for the voice coach (docs/decisions/delightful-extras.md).
  L("voice-amy", "pro", "settings/workout", { fresh: "2026-11-23", shot: false }),
  // New, 2026-11-24: assign a season program to clients or a school team (docs/decisions/coach-programs.md).
  R("coach-assign-program", "coach", "pro", "trainer/programs", { fresh: "2026-11-24", shot: false }),
  // New, 2026-11-25: My team for athletes, team chat and Add athletes on a team card (docs/decisions/school-teams.md "My team").
  R("my-team", "school", "free", "trainer", { fresh: "2026-11-25", shot: false }),
  // New, 2026-11-26: today's workout on the watch face: Wear OS tile and complication, Apple Watch complication, Garmin
  // glance (docs/decisions/watch-apps.md "Today on the watch face").
  L("watch-today", "free", "today", { fresh: "2026-11-26" }),
  // New, 2026-11-26: phone-free workouts on the watch, waiting for Google Play's watch approval like the other watch emails
  // (docs/decisions/watch-apps.md "Phone-free workouts").
  L("watch-alone", "free", "today", { fresh: "2026-11-26", needsFlag: "wearOnPlay" }),
  // New, 2026-11-27: website widgets for official gyms: class schedule, equipment and a badge (docs/decisions/gyms.md
  // "Website widgets").
  R("gym-widgets", "gym", "free", "gym", { fresh: "2026-11-27", shot: false }),
  // New, 2026-11-27: a share button beside every max, heaviest set and best (docs/decisions/sharing.md "Share one stat").
  L("share-stats", "free", "stats", { fresh: "2026-11-27" }),
  // New, 2026-11-27: the free workout generator on the website, whose links open the app (docs/decisions/workout-generator.md).
  // Its picture is the website's generator, not an app screen (scripts/generator-shots.mjs).
  L("workout-generator", "free", "today", { fresh: "2026-11-27" }),
  // New, 2026-11-27: 30-day challenges with a printable calendar on the website (docs/decisions/thirty-day-challenges.md).
  L("thirty-day", "free", "challenge", { fresh: "2026-11-27" }),
  // New, 2026-11-27: printable one-page plans, Print routine in the app and a PDF of every program
  // (docs/decisions/printable-plans.md). Its picture is a printed sheet.
  L("printable-plans", "free", "programs", { fresh: "2026-11-27", art: "print" }),
  // New, 2026-11-27: lift mastery stars and the figure colours, share card frames and profile titles they unlock
  // (docs/decisions/lift-mastery.md).
  L("lift-mastery", "free", "achievements", { fresh: "2026-11-27" }),
  // New, 2026-11-29: Plan my week, days, times and gym, with reminders that quote the plan (docs/decisions/week-plan.md).
  L("plan-my-week", "free", "today", { fresh: "2026-11-29" }),
  // New, 2026-11-29: earn a missed week back with one workout past the goal (docs/decisions/engagement-and-juice.md
  // "Earn the week back").
  L("earn-week-back", "free", "achievements", { fresh: "2026-11-29" }),
  // New, 2026-12-04: GIFs in coach chat and club chat via Giphy (docs/decisions/trainer-mode.md "Chat GIFs").
  L("chat-gifs", "free", "friends", { fresh: "2026-12-04", shot: false }),
  // New, 2026-12-04: hold-to-record voice messages in coach 1:1 chat (docs/decisions/trainer-mode.md "Voice messages").
  L("coach-voice-messages", "free", "trainer/messages", { fresh: "2026-12-04", shot: false }),
  // New, 2026-12-04: Keep it simple hides game chrome, keeps earning (docs/decisions/engagement-and-juice.md).
  L("keep-it-simple", "free", "settings/look", { fresh: "2026-12-04", shot: false }),
  // New, 2026-12-04: later sets of the same exercise adapt from earlier ones this session
  // (docs/decisions/mid-workout-adjustment.md).
  L("mid-workout-adjust", "free", "workout", { fresh: "2026-12-04" }),
  // New, 2026-12-04: Forge Score on Progress — relative strength number, Bring up row, share
  // (docs/decisions/stats-and-recovery-map.md "Forge Score").
  L("forge-score", "free", "stats", { fresh: "2026-12-04", shot: false }),
  // New, 2026-12-05: Official Plans library (~200 plans, likes, For you ranking) (docs/decisions/official-plans.md).
  // Extended 2026-12-17: kind / days / focus filters + standing plan vs template clarity.
  L("official-plans", "both", "plans", { fresh: "2026-12-19" }),
  // New, 2026-12-04: connect your own AI assistant, read-only (docs/decisions/ai-assistant.md). No picture: Connected
  // apps' AI assistants only shows the lifter's own connections. Never names the assistant (no other app's name).
  L("ai-assistant", "pro", "connections", { fresh: "2026-12-05", shot: false }),
  // New, 2026-12-06: lifetime personal Pro on the website (docs/decisions/money.md "Lifetime Pro on the web").
  L("lifetime-pro", "pro", "pro", { fresh: "2026-12-06", shot: false }),
  // New, 2026-12-05: personal bests and Workout done on the wrist (docs/decisions/watch-apps.md "Celebration on the wrist").
  L("watch-celebrate", "free", "today", { fresh: "2026-12-05", shot: false }),
  // New, 2026-12-05: native phone polish — rich haptics, Spotlight/dynamic shortcuts, widget light/dark,
  // iOS home quick actions, Android splash and predictive back (docs/decisions/voice-and-system-shortcuts.md,
  // engagement-and-juice.md, platform-deltas.md).
  L("native-phone-polish", "free", "settings/look", { fresh: "2026-12-08", shot: false }),
  // New, 2026-12-05: milestone moments on Done and in the PR banner (docs/decisions/delightful-extras.md
  // "Milestone moments"). No picture: the end-of-workout screen varies with what happened.
  L("milestones", "free", "today", { fresh: "2026-12-05", shot: false }),
  // New, 2026-12-05: desktop web keyboard, floating rest timer, richer install (docs/decisions/desktop-layout.md).
  L("web-desk-pwa", "free", "settings", { fresh: "2026-12-05", shot: false }),
  // New, 2026-12-05: richer lock-screen live workout (Workout done, in-place Log set, segmented progress)
  // (docs/decisions/workout-screen.md). No picture: needs a phone lock screen / Live Activity capture.
  L("lock-screen-live", "free", "settings/workout", { fresh: "2026-12-08", shot: false }),
  // New, 2026-12-07: "Done for today" on the home-screen widgets, the Quick Settings tile, the iOS control and the watch
  // faces (docs/decisions/delightful-extras.md). No picture: the widgets are native, and the demo lifter's day never ends
  // with a finished workout the screenshot can show.
  L("done-today-widget", "free", "today", { fresh: "2026-12-07", shot: false }),
  // New, 2026-12-07: one-tap replies to a friend's gym check-in, pushed and in Activity (docs/decisions/friends.md). No
  // picture: a check-in only exists between two signed-in friends.
  L("checkin-replies", "free", "friends", { fresh: "2026-12-07", shot: false }),
  // New, 2026-12-07: Forged year story and New Year challenge (docs/decisions/forged.md). No screenshot until forged shots exist.
  L("forged", "free", "forged", { fresh: "2026-12-07", shot: false }),
  // New, 2026-12-08: ordinary Done line and rest-day card (docs/decisions/delightful-extras.md "Quiet moments pass").
  // Secrets stay off weekly tips on purpose. No picture: Done and rest day vary with the schedule.
  L("quiet-moments", "free", "today", { fresh: "2026-12-08", shot: false }),
  // New, 2026-12-08: Liftsmith coach, the in-app AI coach with confirmed actions and monthly credits
  // (docs/decisions/liftsmith-coach.md). No picture: the chat only exists for a signed-in adult with credits.
  L("liftsmith-coach", "both", "today", { fresh: "2026-12-08", shot: false }),
  // New, 2026-12-08: Rate Liftsmith in Help and happier store-rating moments (docs/decisions/growth.md).
  L("dyk-rate", "free", "settings", { roundup: true, fresh: "2026-12-08", shot: false }),
  // New, 2026-12-30: swap or exclude exercises from Today before starting, plus smarter Push days, block starts and
  // cousin-lift starting weights (docs/decisions/today-screen.md, pick-weights.md, training-engine.md).
  L("today-swap-exclude", "free", "today", { fresh: "2026-12-30", shot: false }),
];

/** Pro's prices, as the emails say them (docs/decisions/money.md). */
export const PRO_PRICE = { monthly: "$6.99", annual: "$39.99", lifetime: "$129.99" } as const;
