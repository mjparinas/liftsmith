// Feature flags (Gradelings pattern, AGENTS.md "Borrowed from Gradelings"). Every flag is defined here in code
// with its default and allowed values, so the admin panel can only switch things that exist. Its value for
// everyone and a rollout to a share of installs live on the server (src/server/flags.ts); the app
// reads them from /api/flags/ (src/lib/remoteFlags.ts) and keeps the last answer on the device, so flags work
// offline and change without a store release. A value set on this device (a hidden test switch) wins over both.
import { hash } from "./random";

export const FLAGS = {
  /** Length of the Pro trial offered at the end of setup (Melvin, 2026-11-09: 14 days; 7 can be rolled out from the Flags tab). */
  trialDays: {
    default: 14,
    options: [7, 14] as const,
    label: "Trial length (days)",
    description: "How long the Pro trial offered at the end of setup lasts. The public site always says 14 days.",
  },
  /** Labs (src/lib/labs.ts): camera rep counting on the workout screen, switched on in Settings › Labs (Pro). */
  labRepCount: {
    default: false,
    options: [false, true] as const,
    label: "Labs: camera rep counting",
    description: "Camera rep counting on the workout screen, an experiment Pro lifters switch on in Settings › Labs.",
  },
  /** Labs: counting reps from the phone's motion sensors on the workout screen (off: it was unreliable in tests). */
  repMotion: {
    default: false,
    options: [false, true] as const,
    label: "Phone-motion rep counting",
    description: "Counting reps from the phone's motion sensors on the workout screen. Off because it was unreliable in tests.",
  },
  /** Labs: bar speed from the camera while counting reps, with a stop-or-keep-going line. */
  labBarSpeed: {
    default: false,
    options: [false, true] as const,
    label: "Labs: camera bar speed",
    description: "Bar speed from the camera while counting reps, with how much it has dropped and when to end the set.",
  },
  /** Friends and the workout feed (docs/decisions/friends.md). Off hides Friends in the app and stops the server answering. */
  social: {
    default: true,
    options: [true, false] as const,
    label: "Friends and the feed",
    description: "Follow people, post workouts, likes and comments. Turn off to hide Friends everywhere and stop new posts at once.",
  },
  /** The Liftsmith community: ideas, bugs, votes and comments about the app itself (docs/decisions/community.md). */
  community: {
    default: true,
    options: [true, false] as const,
    label: "Community (ideas and bugs)",
    description:
      "Lifters post ideas and bugs, vote and comment. Turn off to hide it in the app and stop new posts at once; the website keeps showing what's there.",
  },
  /** Labs: the Wear OS or Apple Watch app counts reps from wrist motion and fills in the phone's live set. */
  labWatchReps: {
    default: false,
    options: [false, true] as const,
    label: "Labs: watch rep counting",
    description: "The Wear OS or Apple Watch app counts reps from wrist motion during a set and fills them in on the phone.",
  },
  /** Labs: the set logs itself a few seconds after the rep counter's last rep (handsFree.ts). */
  labHandsFree: {
    default: false,
    options: [false, true] as const,
    label: "Labs: hands-free sets",
    description: "While a rep counter is counting, the set logs itself a few seconds after the last rep and rest starts.",
  },
  /** Labs: the watch also sees the next set start during rest, and every watch-counted set logs itself (watchAuto.ts). */
  labWatchAuto: {
    default: false,
    options: [false, true] as const,
    label: "Labs: hands-free watch sets",
    description:
      "With watch rep counting on: rest ends when the watch sees the next set start, the set logs itself after the last rep, and the watch buzzes at each step.",
  },
  /** Labs: bar speed from the watch's wrist motion, and today's max from warm-ups without the camera (barSpeed.ts, speedMax.ts). */
  labWatchSpeed: {
    default: false,
    options: [false, true] as const,
    label: "Labs: wrist bar speed",
    description:
      "With watch rep counting on: each rep's lifting speed from the watch, a buzz when the set has slowed enough to end, and warm-up speeds for today's max.",
  },
  /** Labs: rest ends early once the heart rate is back down (restReady.ts, hrRestCut). */
  labHrRest: {
    default: false,
    options: [false, true] as const,
    label: "Labs: heart-rate rest timer",
    description: "Rest ends early once a heart rate monitor or watch shows the heart rate back near where the set started.",
  },
  /** Labs: a form check from the camera while counting reps (depth, short range, lean), with a tip between sets. */
  labFormCheck: {
    default: false,
    options: [false, true] as const,
    label: "Labs: camera form check",
    description: "Squat depth, short reps and a lean to one side, read by the camera while counting reps, with one tip between sets.",
  },
  /** Labs: say a set ("100 for 8", "too easy") on the workout screen, heard by the phone's on-device recognizer. */
  labVoiceLog: {
    default: false,
    options: [false, true] as const,
    label: "Labs: voice set logging",
    description: 'A microphone on the workout screen: say "100 for 8" or "too easy" to log a set, recognized on the device.',
  },
  /** Labs: today's max from warm-up bar speed, and a nudge to the working weight before the first hard set. */
  labSpeedMax: {
    default: false,
    options: [false, true] as const,
    label: "Labs: today's max from warm-ups",
    description: "Estimates today's max from the camera's warm-up bar speeds and suggests a lighter or heavier first working set.",
  },
  /** Labs: after a camera-counted set, a replay of the bar's path from the pose landmarks, with one cue. */
  labBarPath: {
    default: false,
    options: [false, true] as const,
    label: "Labs: bar path replay",
    description: "After a camera-counted squat, deadlift or overhead press, replays the bar's path with one cue on where it drifted.",
  },
  /** Labs: bikes, rowers, treadmills and cross trainers over Bluetooth (FTMS) fill in cardio sets (ftms.ts, machine.ts). */
  labGymMachines: {
    default: false,
    options: [false, true] as const,
    label: "Labs: Bluetooth gym machines",
    description:
      "Bikes, rowers, treadmills and cross trainers that share their data over Bluetooth fill in time, distance and power on cardio.",
  },
  /** Labs: a Bluetooth scale (Weight Scale or Body Composition Service) fills in the weigh-in (scale.ts). */
  labScale: {
    default: false,
    options: [false, true] as const,
    label: "Labs: Bluetooth smart scale",
    description: "A scale that shares its reading over Bluetooth the standard way fills in weight and body fat on the weigh-in.",
  },
  /** Labs: the tempo coach counts each rep's lowering, hold and lifting out in sounds and haptics (src/lib/tempo.ts). */
  labTempo: {
    default: false,
    options: [false, true] as const,
    label: "Labs: tempo coach",
    description:
      "On tempo and paused lifts, a button above Log set counts every second of each rep's lowering, hold and lift in sound and haptics.",
  },
  /** Labs: volume up on the phone or earbuds logs the set (volumeKeys.ts, VolumeKeysPlugin on both phones). */
  labVolumeLog: {
    default: false,
    options: [false, true] as const,
    label: "Labs: volume button logs a set",
    description:
      "In the Android and iOS apps, volume up on the phone or Bluetooth earbuds logs the set as planned while the workout is on screen.",
  },
  /**
   * Coach plans (src/lib/coachPlans.ts, docs/decisions/money.md "Coach plans"). Off: every coach keeps the old limit of 30
   * clients and no plan is shown. Turn on once the store products and Stripe prices exist; the grace for coaches who
   * already have more than Pro's limit starts then.
   */
  /**
   * The Wear OS app is live on Google Play (Melvin, 2026-11-26): Getting started's watch email (src/server/tour.ts) and
   * the weekly "Your workout on your wrist" tip wait for it. Turn on once Google approves the Wear OS release.
   */
  wearOnPlay: {
    default: false,
    options: [false, true] as const,
    label: "Wear OS app on Google Play",
    description:
      "Turns on the Wear OS email in Getting started and the weekly watch tip. Turn on once Google Play approves the Wear OS app.",
  },
  coachPlans: {
    default: false,
    options: [false, true] as const,
    label: "Coach plans",
    description:
      "Pro covers a few clients and Coach and Coach Plus cover more. Turn on once the store products and Stripe prices exist. Coaches over the limit keep 30 for 90 days.",
  },
  /**
   * Liftsmith's share of what clients pay a coach on plain Pro (Pro's free clients), once coach plans are on (Melvin,
   * 2026-11-15: "a nominal platform fee for the 3 free clients, 2%"). Coach and Coach Plus pay none, nor do high school
   * coaches. src/server/coachPay.ts feeFor.
   */
  coachPayFee: {
    default: 2,
    options: [0, 1, 2, 3, 5] as const,
    label: "Fee on client payments (Pro coaches)",
    description:
      "Percent Liftsmith keeps from what clients pay a coach on plain Pro, once coach plans are on. Coach and Coach Plus pay nothing.",
  },
  /** Clients a coach can have with Pro, once coach plans are on. */
  coachProClients: {
    default: 3,
    options: [3, 5, 10] as const,
    label: "Clients with Pro",
    description: "How many clients a coach can have on plain Pro before they need a coach plan.",
  },
  /** Clients a coach can have with the Coach plan (Coach Plus has no set limit). */
  coachClients: {
    default: 25,
    options: [25, 15, 20, 30, 50] as const,
    label: "Clients with Coach",
    description: "How many clients the Coach plan allows. Coach Plus has no set limit.",
  },
  /**
   * Give a month, get a month (src/server/earnedPro.ts, docs/decisions/growth.md). Off: invites still connect friends,
   * but no new months are paid out (an invite waiting to pay out pays once it's back on) and the app stops saying so.
   */
  referralReward: {
    default: true,
    options: [true, false] as const,
    label: "Invite reward",
    description:
      "A friend who joins with a lifter's invite link and finishes three workouts gives both a month of Pro. Off: invites still connect friends, but nothing is paid out and the app stops mentioning it.",
  },
  /**
   * Campus clubs (src/server/earnedPro.ts `clubEarnsPro`, docs/decisions/growth.md). Off: clubs stay as they are,
   * nobody earns Pro for running one, and the app stops saying so.
   */
  campusClubs: {
    default: true,
    options: [true, false] as const,
    label: "Campus club Pro",
    description:
      "A club leader has Pro free while 5 or more members of a club they started, the leader included, each finished a workout in the last 14 days. Off: clubs stay as they are, and nobody earns Pro this way.",
  },
  /**
   * The admin panel's AI helpers (src/server/ai.ts, docs/decisions/admin-ai.md): report suggestions, gym details and
   * duplicates, Ask AI on every tab, Inbox drafts and the digest's summary. The kill switch: off stops every request at once.
   * Admin only; the app never reads it.
   */
  aiHelpers: {
    adminOnly: true,
    default: true,
    options: [true, false] as const,
    label: "Admin AI helpers",
    description:
      "Claude suggests what to do with reports, fills in gym details, says what needs doing on any tab, drafts Inbox replies and sums up the digest. Off stops every AI request at once.",
  },
  /**
   * The gym import's AI step (src/server/gymAutoFill.ts, docs/decisions/gyms.md "One button"): off, the import and the
   * daily refresh skip it and go straight on. Switched from Admin › Gyms › Import (Melvin, 2026-11-16). Admin only.
   */
  gymImportAi: {
    adminOnly: true,
    default: true,
    options: [true, false] as const,
    label: "Gym import: AI step",
    description:
      "After reading gym websites, Claude fills what's still missing (checked answers, empty fields of unclaimed gyms only). Off: imports and the daily refresh skip the AI step.",
  },
  /**
   * The most the admin AI helpers may spend in a Pacific day, in US dollars (Melvin has $100 of credit until 2026-12-11).
   * Typed as a dollar amount, not picked from a list (Melvin, 2026-11-19); over $50 the Flags tab asks "Are you sure?".
   */
  aiDailyCap: {
    adminOnly: true,
    default: 2,
    options: [] as number[],
    amount: { min: 0.01, max: 1000, confirmAbove: 50 },
    label: "AI daily cap (US$)",
    description: "The most the admin AI helpers may spend in a day (midnight to midnight Pacific). Once reached, they stop until tomorrow.",
  },
  /**
   * The AI assistant connection (MCP, src/server/assistantAuth.ts, docs/decisions/ai-assistant.md; Melvin, 2026-12-04):
   * off, no new assistant can connect and every connected one is refused until it's back on. Links are kept. Admin only.
   */
  assistantLink: {
    adminOnly: true,
    default: true,
    options: [true, false] as const,
    label: "AI assistant connection",
    description:
      "Lifters with Pro connect an AI assistant (Claude) that reads their training through MCP, read-only. Off: no new connections, and connected assistants are refused until it's back on.",
  },
  /** Liftsmith coach, the in-app AI chat (docs/decisions/liftsmith-coach.md). Off hides it in the app and the server refuses every turn. */
  liftsmithCoach: {
    default: true,
    options: [true, false] as const,
    label: "Liftsmith coach (in-app AI)",
    description:
      "The in-app AI chat that explains the plan and proposes actions the lifter confirms. Separate from AI assistant connections and admin AI helpers. Off: hidden in the app, and the server refuses every turn.",
  },
  /** Labs: Sonos speakers controlled from the workout, and music that follows it (src/lib/sonos.ts, docs/decisions/sonos.md). */
  labSonos: {
    default: false,
    options: [false, true] as const,
    label: "Labs: Sonos",
    description: "Play, pause, skip and change the volume of a Sonos speaker from the workout; louder for sets, quieter for rest.",
  },
} as const;

export type FlagName = keyof typeof FLAGS;
export type FlagValue<K extends FlagName> = (typeof FLAGS)[K]["options"][number];
export type AnyFlagValue = string | number | boolean;

export const FLAG_CACHE_KEY = "liftsmith.flags";
export const FLAG_LOCAL_KEY = "liftsmith.flags.local";

export const isFlagName = (v: unknown): v is FlagName => typeof v === "string" && Object.prototype.hasOwnProperty.call(FLAGS, v);
/** A flag typed as an amount instead of picked from `options`: any number from `min` to `max`, in whole cents. */
export type FlagAmount = { min: number; max: number; confirmAbove: number };
export const flagAmount = (name: FlagName): FlagAmount | null => {
  const d = FLAGS[name];
  return "amount" in d ? d.amount : null;
};
/** Whether `v` is an amount in range with at most two decimals. */
export const validAmount = (a: FlagAmount, v: unknown): v is number =>
  typeof v === "number" && Number.isFinite(v) && v >= a.min && v <= a.max && Math.abs(Math.round(v * 100) - v * 100) < 1e-6;

/** Whether `v` is one of the flag's allowed values (or, for an amount flag, an amount in its range). */
export const allowed = (name: FlagName, v: unknown): v is AnyFlagValue => {
  const a = flagAmount(name);
  return a ? validAmount(a, v) : (FLAGS[name].options as readonly unknown[]).includes(v);
};

function read(key: string): Partial<Record<FlagName, unknown>> {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "{}") ?? {};
  } catch {
    return {};
  }
}
function write(key: string, v: Record<string, unknown>) {
  try {
    localStorage.setItem(key, JSON.stringify(v));
  } catch {
    // Storage full or blocked: defaults still apply.
  }
}

/** The flag's value: this device's own setting, else the cached server value, else the default. */
export function flag<K extends FlagName>(name: K): FlagValue<K> {
  for (const v of [read(FLAG_LOCAL_KEY)[name], read(FLAG_CACHE_KEY)[name]]) if (allowed(name, v)) return v as FlagValue<K>;
  return FLAGS[name].default as FlagValue<K>;
}

/** Stores flag values from the server (or a test) on top of what's cached. Unknown flags and values are dropped. */
export function cacheFlags(values: Record<string, unknown>) {
  const next = { ...read(FLAG_CACHE_KEY) };
  for (const [k, v] of Object.entries(values)) if (isFlagName(k) && allowed(k, v)) next[k] = v;
  write(FLAG_CACHE_KEY, next);
}

/** Replaces the cached server values with the server's latest answer, so a flag set back to its default clears. */
export function replaceServerFlags(values: Record<string, unknown>) {
  const next: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(values)) if (isFlagName(k) && allowed(k, v)) next[k] = v;
  write(FLAG_CACHE_KEY, next);
}

/** This device's own value for a flag (a hidden test switch), which the server never overrides. */
export function setLocalFlag<K extends FlagName>(name: K, value: FlagValue<K>) {
  write(FLAG_LOCAL_KEY, { ...read(FLAG_LOCAL_KEY), [name]: value });
}

/** A stable bucket from 0 to 9,999 for an install, so the same installs keep a partial rollout as it grows. */
export const bucket = (seed: string) => hash(seed) % 10_000;
