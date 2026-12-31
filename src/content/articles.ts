// Guides and blog posts for the public site. Written as data so the pages, the sitemap and the tests read
// the same list. Inline text can hold [links](/path/) and **bold**. Every article carries calls to action:
// one near the top (added by the page), at least one { cta } block in the body, and the banner at the end.
// Rules (checked in seo.test.ts): only features that ship today, no other apps' or trademarked programs'
// names, every link goes to a page that exists, and every exercise id is in the library.
import { BLOG_A } from "./blog/a";
import { BLOG_AA } from "./blog/aa";
import { BLOG_AB } from "./blog/ab";
import { BLOG_AC } from "./blog/ac";
import { BLOG_AD } from "./blog/ad";
import { BLOG_AE } from "./blog/ae";
import { BLOG_AUTO_SUPERSETS } from "./blog/autoSupersets";
import { BLOG_B } from "./blog/b";
import { BLOG_C } from "./blog/c";
import { BLOG_CLUB_CHAT } from "./blog/clubChat";
import { BLOG_COACH_CHECKINS } from "./blog/coachCheckins";
import { BLOG_COACH_PROGRAMS } from "./blog/coachPrograms";
import { BLOG_COMMUNITY } from "./blog/community";
import { BLOG_D } from "./blog/d";
import { BLOG_E } from "./blog/e";
import { BLOG_EARN_WEEK_BACK } from "./blog/earnWeekBack";
import { BLOG_F } from "./blog/f";
import { BLOG_FEATURE_GUIDES } from "./blog/featureGuides";
import { BLOG_FITNESS_TESTS } from "./blog/fitnessTests";
import { BLOG_FORM_CUES } from "./blog/formCues";
import { BLOG_FORM_VIDEOS } from "./blog/formVideos";
import { BLOG_FRESH_START } from "./blog/freshStart";
import { BLOG_G } from "./blog/g";
import { BLOG_GYM_CHAINS } from "./blog/gymChains";
import { BLOG_GYM_CLASSES } from "./blog/gymClasses";
import { BLOG_GYM_INSIGHTS } from "./blog/gymInsights";
import { BLOG_GYM_OPEN_NOW } from "./blog/gymOpenNow";
import { BLOG_GYM_WIDGETS } from "./blog/gymWidgets";
import { BLOG_H } from "./blog/h";
import { BLOG_HEALTH_TRENDS } from "./blog/healthTrends";
import { BLOG_I } from "./blog/i";
import { BLOG_ICON_BADGE } from "./blog/iconBadge";
import { BLOG_INVITES } from "./blog/invites";
import { BLOG_J } from "./blog/j";
import { BLOG_K } from "./blog/k";
import { BLOG_L } from "./blog/l";
import { BLOG_LIFT_MASTERY } from "./blog/liftMastery";
import { BLOG_M } from "./blog/m";
import { BLOG_MACHINE_TAKEN } from "./blog/machineTaken";
import { BLOG_MY_TEAM } from "./blog/myTeam";
import { BLOG_N } from "./blog/n";
import { BLOG_NEW_FEATURES } from "./blog/newFeatures";
import { BLOG_O } from "./blog/o";
import { BLOG_OUTSIDE_WORKOUTS } from "./blog/outsideWorkouts";
import { BLOG_P } from "./blog/p";
import { BLOG_PLAN_WEEK } from "./blog/planWeek";
import { BLOG_PREGNANCY } from "./blog/pregnancy";
import { BLOG_PRINTABLE_PLANS } from "./blog/printablePlans";
import { BLOG_Q } from "./blog/q";
import { BLOG_R } from "./blog/r";
import { BLOG_REHAB_DONE } from "./blog/rehabDone";
import { BLOG_REHAB_PHASES } from "./blog/rehabPhases";
import { BLOG_ROUTINE_LIBRARY } from "./blog/routineLibrary";
import { BLOG_S } from "./blog/s";
import { BLOG_SCREENSHOT_SHARE } from "./blog/screenshotShare";
import { BLOG_SEARCH_TOPICS } from "./blog/searchTopics";
import { BLOG_SEASONS } from "./blog/seasons";
import { BLOG_SETTINGS_SEARCH } from "./blog/settingsSearch";
import { BLOG_SHARE_STATS } from "./blog/shareStats";
import { BLOG_SITE_PAGES } from "./blog/sitePages";
import { BLOG_SPORTS_STRENGTH } from "./blog/sportsStrength";
import { BLOG_T } from "./blog/t";
import { BLOG_TEAM_SESSION } from "./blog/teamSession";
import { BLOG_THIRTY_DAY } from "./blog/thirtyDay";
import { BLOG_U } from "./blog/u";
import { BLOG_USUAL_TIME } from "./blog/usualTime";
import { BLOG_V } from "./blog/v";
import { BLOG_W } from "./blog/w";
import { BLOG_WATCH_ALONE } from "./blog/watchAlone";
import { BLOG_WATCH_TIMER } from "./blog/watchTimer";
import { BLOG_WATCH_TODAY } from "./blog/watchToday";
import { BLOG_WIDGETS } from "./blog/widgets";
import { BLOG_WORKOUT_GENERATOR } from "./blog/workoutGenerator";
import { BLOG_X } from "./blog/x";
import { BLOG_Y } from "./blog/y";
import { BLOG_Z } from "./blog/z";
import { GUIDES } from "./guides";

export type CtaTopic =
  | "plan"
  | "plates"
  | "onerm"
  | "recovery"
  | "rest"
  | "warmup"
  | "deload"
  | "progress"
  | "home"
  | "bodyweight"
  | "time"
  | "heart"
  | "injury"
  | "comeback"
  | "tdee"
  | "log"
  | "rir"
  | "labs"
  | "watch"
  | "measure"
  | "health"
  | "stretch"
  | "coach"
  | "challenge";

export type Block =
  { h2: string } | { p: string } | { ul: string[] } | { ol: string[] } | { tip: string } | { cta: CtaTopic } | { exercises: string[] };

export interface Article {
  slug: string;
  kind: "guide" | "blog";
  title: string;
  /** The title in search results when the headline doesn't carry the words people search ("beginner gym workout
   * plan"). Under 60 characters. The page's own headline stays `title`. */
  seoTitle?: string;
  /** Under 160 characters, for search results. */
  description: string;
  /** ISO date. */
  date: string;
  updated?: string;
  tag: string;
  /** Topic of the banner at the end. */
  cta: CtaTopic;
  body: Block[];
  faq?: [string, string][];
}

/** What each call to action says: specific to what the reader just read, always one tap into the app. */
export const CTA_COPY: Record<CtaTopic, { title: string; body: string; button: string; href?: string }> = {
  plan: {
    title: "Get a workout planned for you today",
    body: "Liftsmith picks your exercises, sets, reps and weights from your equipment and recovery, then moves them forward every session.",
    button: "Get today's workout",
  },
  plates: {
    title: "Never do plate math again",
    body: "Liftsmith shows which plates go on each side for every set, using the plates your gym actually has, and the next set's plates while you rest.",
    button: "Try it free",
  },
  onerm: {
    title: "Track your max without testing it",
    body: "Liftsmith estimates your one-rep max from every set you log and shows how it's trending, so you see progress without risking a max attempt.",
    button: "Start tracking free",
  },
  recovery: {
    title: "See which muscles are ready",
    body: "Liftsmith's 3D recovery map shows how recovered each muscle is from what you've lifted, and plans around the ones that need rest.",
    button: "See your recovery map",
  },
  rest: {
    title: "A rest timer that starts itself",
    body: "Log a set and Liftsmith starts the right rest for that lift, counts it down on your lock screen and tells you when to go.",
    button: "Try the rest timer",
  },
  warmup: {
    title: "Warm-up sets, worked out for you",
    body: "Liftsmith adds ramp-up sets before your first heavy lift, on weights your plates can make, and counts them in the workout length.",
    button: "Get your warm-ups",
  },
  deload: {
    title: "Deloads that happen on time",
    body: "Liftsmith runs training blocks with a lighter week built in, and offers an early deload when your logged sets show fatigue building.",
    button: "Train in blocks free",
  },
  progress: {
    title: "Know exactly what to lift next time",
    body: "Liftsmith adds a rep or a step of weight when you earn it, and pulls back when you miss, so every session moves you forward.",
    button: "Start progressing",
  },
  home: {
    title: "A plan built for your home gym",
    body: "Tell Liftsmith what you own, down to the plates and dumbbells, and every workout uses only that.",
    button: "Plan my home workouts",
  },
  bodyweight: {
    title: "Full workouts with no equipment",
    body: "Pick the bodyweight gym in Liftsmith and get a complete plan for every muscle, with harder variations as you get stronger.",
    button: "Start a bodyweight plan",
  },
  time: {
    title: "Pick your minutes, get a workout",
    body: "Slide Liftsmith to 20, 30 or 45 minutes and it builds a workout that fits, warm-ups and rest included.",
    button: "Build a short workout",
  },
  heart: {
    title: "Heart rate on every set",
    body: "Pair a Bluetooth heart rate strap or watch and Liftsmith records your heart rate through each set and rest, with no extra taps.",
    button: "Connect a monitor",
  },
  injury: {
    title: "Keep training around a sore spot",
    body: "Tell Liftsmith what hurts and it skips or lightens the exercises that load it, and swaps in ones that don't. It isn't medical advice.",
    button: "Set up injury mode",
  },
  comeback: {
    title: "Ease back in with a plan",
    body: "Liftsmith reads how long you've been away and eases your first sessions back, then builds up from there.",
    button: "Plan my comeback",
  },
  tdee: {
    title: "Calories that keep up with you",
    body: "Liftsmith recalculates your daily calorie burn as your weight and training change, from your weigh-ins and the days you actually train.",
    button: "Try it free",
  },
  log: {
    title: "Log a set in one tap",
    body: "Liftsmith fills in every set before you lift. Tap once when it's done and the rest timer starts on its own.",
    button: "Start logging free",
  },
  rir: {
    title: "Effort targets on every set",
    body: "Liftsmith sets how many reps to leave in the tank for each week of your block, and adjusts from what you report.",
    button: "Train by effort",
  },
  labs: {
    title: "Let your camera count the reps",
    body: "With Liftsmith Pro, Labs counts your reps and reads bar speed from your phone's camera, then says when to end the set. Video never leaves your phone.",
    button: "Try Labs",
  },
  watch: {
    title: "Your workout on your wrist",
    body: "Liftsmith shows the next set, the rest countdown and your heart rate on Wear OS and Apple Watch, with Log set one tap away.",
    button: "Lift with your watch",
  },
  measure: {
    title: "Progress the scale can't see",
    body: "Log weigh-ins, body fat and tape measurements in Liftsmith with a few taps, and get a coach's note when your waist starts to move.",
    button: "Start tracking free",
  },
  health: {
    title: "Plan around how you slept",
    body: "Liftsmith reads sleep, HRV, resting heart rate and weigh-ins from Health Connect or Apple Health, and saves every workout back.",
    button: "Connect your health app",
  },
  stretch: {
    title: "Stretches picked for today's muscles",
    body: "Liftsmith builds a warm-up for today's plan and a cool-down for what you just trained, with a 3D demo and a timer for every stretch.",
    button: "Try guided stretching",
  },
  // For coaches: goes to the coach page (/coaches/), not straight into the app.
  coach: {
    title: "Coach your clients in Liftsmith",
    body: "Send one invite link, see which client needs you first, and give them routines and a note. Being your client is free.",
    button: "See how coaching works",
    href: "/coaches/",
  },
  // 30-day challenges: goes to the challenges with their printable calendars (/challenges/), each with Join in the app.
  challenge: {
    title: "Pick a 30-day challenge",
    body: "Twelve challenges at three levels, each with a calendar to print. Join one in Liftsmith and Today shows the day's number with a one-tap Done.",
    button: "See the challenges",
    href: "/challenges/",
  },
};

export const ARTICLES: Article[] = [
  ...GUIDES,
  ...BLOG_A,
  ...BLOG_B,
  ...BLOG_C,
  ...BLOG_D,
  ...BLOG_E,
  ...BLOG_F,
  ...BLOG_G,
  ...BLOG_H,
  ...BLOG_I,
  ...BLOG_J,
  ...BLOG_K,
  ...BLOG_L,
  ...BLOG_M,
  ...BLOG_N,
  ...BLOG_O,
  ...BLOG_P,
  ...BLOG_Q,
  ...BLOG_R,
  ...BLOG_S,
  ...BLOG_T,
  ...BLOG_U,
  ...BLOG_V,
  ...BLOG_W,
  ...BLOG_X,
  ...BLOG_Y,
  ...BLOG_Z,
  ...BLOG_AA,
  ...BLOG_AB,
  ...BLOG_AC,
  ...BLOG_AD,
  ...BLOG_AE,
  ...BLOG_INVITES,
  ...BLOG_REHAB_DONE,
  ...BLOG_REHAB_PHASES,
  ...BLOG_COACH_PROGRAMS,
  ...BLOG_SCREENSHOT_SHARE,
  ...BLOG_SHARE_STATS,
  ...BLOG_FORM_CUES,
  ...BLOG_AUTO_SUPERSETS,
  ...BLOG_CLUB_CHAT,
  ...BLOG_COMMUNITY,
  ...BLOG_COACH_CHECKINS,
  ...BLOG_SITE_PAGES,
  ...BLOG_WIDGETS,
  ...BLOG_NEW_FEATURES,
  ...BLOG_FEATURE_GUIDES,
  ...BLOG_SEARCH_TOPICS,
  ...BLOG_HEALTH_TRENDS,
  ...BLOG_SEASONS,
  ...BLOG_GYM_CLASSES,
  ...BLOG_GYM_OPEN_NOW,
  ...BLOG_GYM_CHAINS,
  ...BLOG_GYM_INSIGHTS,
  ...BLOG_SETTINGS_SEARCH,
  ...BLOG_ICON_BADGE,
  ...BLOG_OUTSIDE_WORKOUTS,
  ...BLOG_FORM_VIDEOS,
  ...BLOG_ROUTINE_LIBRARY,
  ...BLOG_TEAM_SESSION,
  ...BLOG_MY_TEAM,
  ...BLOG_MACHINE_TAKEN,
  ...BLOG_PREGNANCY,
  ...BLOG_WATCH_TODAY,
  ...BLOG_WATCH_ALONE,
  ...BLOG_WATCH_TIMER,
  ...BLOG_LIFT_MASTERY,
  ...BLOG_PLAN_WEEK,
  ...BLOG_GYM_WIDGETS,
  ...BLOG_USUAL_TIME,
  ...BLOG_WORKOUT_GENERATOR,
  ...BLOG_THIRTY_DAY,
  ...BLOG_PRINTABLE_PLANS,
  ...BLOG_EARN_WEEK_BACK,
  ...BLOG_FRESH_START,
  ...BLOG_SPORTS_STRENGTH,
  ...BLOG_FITNESS_TESTS,
];

export const ARTICLE_BY_SLUG = new Map(ARTICLES.map((a) => [`${a.kind}/${a.slug}`, a]));

/** About 220 words a minute. */
export function readMinutes(a: Article): number {
  const words = a.body
    .flatMap((b) => ("p" in b ? [b.p] : "tip" in b ? [b.tip] : "ul" in b ? b.ul : "ol" in b ? b.ol : "h2" in b ? [b.h2] : []))
    .join(" ")
    .split(/\s+/).length;
  return Math.max(2, Math.round(words / 220));
}
