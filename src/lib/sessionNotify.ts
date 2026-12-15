"use client";

import { t } from "./i18n";
import { isNative } from "./juice";
import { unlisten, type ListenerHandle } from "./nativeListen";

// The live workout notification. In the Capacitor shell this calls the native WorkoutSession
// plugin (a foreground service with a lock-screen countdown and Log set / +30 s buttons). On the
// web it uses a service worker notification that updates at each change, plus a timer for the
// end-of-rest alert while the page is open.

export interface SessionState {
  title: string;
  next: string;
  plates?: string;
  restUntil: number | null;
  /** The whole rest in seconds (+30 s included), for the rest bar on the Android notification and iOS Live Activity. */
  restTotal?: number;
  setLabel: string;
  hr?: number;
  /** Whether the native rest-over alert plays a sound and vibrates (Workout preferences › Rest-over alert). */
  sound?: boolean;
  vibrate?: boolean;
  /** A gentle buzz REST_WARN_S (10) seconds before rest ends, from the Android service and the watches (training.ts restWarnOn). */
  warn?: boolean;
  /** Voice coach: said by the Android service when rest ends (voice.ts). iOS and the web say it in the page. */
  speak?: string;
  /** The cue's language (the app's, which can differ from the phone's), so the speech engine uses the right voice. */
  speakLang?: string;
  /** A few characters for the Android 16 status bar chip and Now Bar, and iOS's compact Dynamic Island, while lifting
   *  (`chipText`). During rest the chip shows the countdown instead. */
  chip?: string;
  /** Working sets logged so far and planned in the whole workout, for the progress bar on both platforms. */
  done?: number;
  total?: number;
  /**
   * Working sets planned for each exercise, in the workout's order, so the progress bar is cut into one segment per
   * exercise (Android 16's progress-style notification and the iOS Live Activity). They add up to `total`.
   */
  segs?: number[];
  /** The workout's id: the watch apps open themselves once per workout (watch-apps.md). */
  sessionId?: string;
  /** Labs, watch rep counting: the Wear OS or Apple Watch app streams its motion for this set (watchMotion.ts). */
  motion?: boolean;
  /** Labs, hands-free watch sets: keep streaming motion through rest too, so the phone sees the next set start (watchAuto.ts). */
  motionRest?: boolean;
  /** Labs, hands-free watch sets: the watch buzzes once each time this id changes (the set started or logged itself). */
  cue?: string;
  /**
   * "Machine taken" (takenSwap.ts): what the watches' Machine taken button swaps to ("Swaps to Dumbbell row, 30 kg × 10").
   * Absent when there's nothing to swap to, or without Pro; the watches show the button only with it.
   */
  taken?: string;
  /** The state after a Machine taken tap and the sets after it, for a tap with the app asleep (sessionAhead.ts takenStep). */
  takenStep?: TakenAheadStep;
  /** Why the exercise on screen is there, after a Machine taken swap ("In for Lat pulldown, which was taken"). */
  why?: string;
  /** The notification after each of the next Log sets (sessionAhead.ts), so Log set works with the app closed. */
  ahead?: AheadStep[];
  /**
   * The set timer for holds, carries and cardio, phase by phase in wall-clock time (setTimer.ts timerPhases), so the
   * lock screen and the watches count it down on their own clocks while the app is asleep. Only while lifting.
   */
  timer?: TimerSegment[];
  /** What the lock screen and watches say when the last phase runs out ("Time's up"). */
  timerOver?: string;
  /**
   * A timed set the watches can start themselves (a hold, carry or cardio set while lifting): Start timer on the wrist
   * counts it there at once and sends the phone "timer" (timerRun.ts startFromWatch). Absent otherwise.
   */
  ts?: TimerOffer;
  /** What the watches can change on this set before Log set: a ladder of weights and the reps (workout/watchAdjust.ts). */
  adj?: WatchAdj;
  /** After an exercise's last set: how did it feel, answered on the watch (workout/watchAdjust.ts watchAsk). */
  ask?: WatchAsk;
  /**
   * A personal best the last set made (workout/watchCelebrate.ts watchPr): the watches show it for a few seconds with
   * their own haptic, once per `id`. Sent while the rest after that set lasts.
   */
  pr?: WatchMoment;
}

/**
 * A moment the watches mark (docs/decisions/watch-apps.md "Celebration on the wrist"): a title ("New best", "Workout
 * done") and one or two lines, already in the app's language. `id` changes with each one, so a watch shows it once.
 */
export interface WatchMoment {
  id: string;
  t: string;
  l: string[];
}

/**
 * The set's weight and reps as the watches change them with the crown, bezel, − / + or keys. `kg` is a ladder of
 * weights around the set's own, lightest first, with `w` the words for each ("102.5 lb", "20 kg each") and `i` where
 * the set's own weight is; both are empty for a bodyweight move (reps only). `key` names the set, and a weight and reps
 * sent back for another set are ignored.
 */
export interface WatchAdj {
  key: string;
  kg: number[];
  w: string[];
  i: number;
  reps: number;
  /** The word after the reps: "reps" or "reps each side", in the app's language. */
  rs: string;
}

/**
 * What a watch needs to run the set timer on its own clock from its own Start timer tap: the set's key, the seconds
 * (each side), 2 for a hold done on each side, `u` for cardio's count-up, the button's words, the phase labels (get set,
 * the first or only side, switch sides, the second side) and what it says when the time is up. The watches use the same
 * 5-second lead-in and switch as setTimer.ts, so their clock and the phone's agree.
 */
export interface TimerOffer {
  key: string;
  s: number;
  d: 1 | 2;
  u?: 1;
  l: string;
  lb: [string, string, string, string];
  o: string;
}

/** "How did Bench press feel?" with three answers (`o`) and the rating each one sends (`v`: 1 too easy, 0, -1 too hard). */
export interface WatchAsk {
  ex: string;
  q: string;
  o: string[];
  v: number[];
}

/** What came with a watch's tap: the weight and reps it settled on (log, adjust), or its answer to `ask` (rate). */
export interface SessionPayload {
  key?: string;
  kg?: number;
  reps?: number;
  ex?: string;
  v?: number;
}

/** One phase of the set timer: a countdown to `to` labelled "Time left", "Switch sides"…, or a count-up from `from`. */
export interface TimerSegment {
  from: number;
  /** Absent for a count-up (cardio), which runs until the set is logged. */
  to?: number;
  label: string;
}

/** The phase showing at `now` (the last one that has started and not ended), or null. Every platform uses the same rule. */
export function timerSegmentAt(timer: readonly TimerSegment[] | undefined, now: number): TimerSegment | null {
  for (const x of timer ?? []) if (x.from <= now && (x.to === undefined || now < x.to)) return x;
  return null;
}

/** What the notification shows after one more Log set, worked out by the app ahead of time (sessionAhead.ts). */
export interface AheadStep {
  title: string;
  setLabel: string;
  next: string;
  plates?: string;
  /** The rest that starts at the tap, in seconds; 0 for none (the last set, or auto-start rest is off). */
  rest: number;
  chip?: string;
  done: number;
  total: number;
  /** Every planned set is logged: the notification says so and further taps do nothing. */
  end?: boolean;
  /** What the watches can change on that set, so a watch can adjust it with the app closed too. */
  adj?: WatchAdj;
}

/** What the notification and watches show after a Machine taken tap made with the app asleep: rest carries on. */
export interface TakenAheadStep extends Omit<AheadStep, "rest" | "end"> {
  why: string;
  ahead: AheadStep[];
}

/**
 * The final "Workout done" state of the Android notification and the iOS Live Activity, shown for a few minutes after
 * Finish (sessionDone.ts builds it): a title, up to three labelled numbers (time, sets, volume) and the new bests line.
 * Whole words from the app's catalogues, so it follows the app's language.
 */
export interface SessionSummaryCard {
  title: string;
  tiles: { k: string; v: string }[];
  bests?: string;
}

/** The status bar chip while lifting: "2/4" for set 2 of 4, "W1/2" for a warm-up. Numbers only, so it fits the
 *  chip's 96 dp (Android shows the text only when it fits) in every language. */
export function chipText(warming: boolean, n: number, total: number): string {
  return `${warming ? "W" : ""}${n}/${total}`;
}

/**
 * Notification buttons send log and add30; voice and system shortcuts also send start (shortcuts.ts). The watches also
 * send adjust (a new weight or reps, a moment after the last turn of the crown), rate (how the exercise felt), taken,
 * their Machine taken button (takenSwap.ts), and timer, their Start timer on a timed set (timerRun.ts).
 */
export type SessionAction = "log" | "add30" | "start" | "adjust" | "rate" | "taken" | "timer";
type Handle = ListenerHandle;
type Plugin = {
  update(s: SessionState): Promise<void>;
  /** `summary` keeps the phone Live Activity / notification on "Workout done"; `done` is the watches' celebration. */
  stop(o?: { summary?: SessionSummaryCard; done?: WatchMoment }): Promise<void>;
  requestPermission(): Promise<{ granted: boolean }>;
  addListener(event: "action", cb: (e: { action: SessionAction; at?: number; data?: unknown }) => void): Handle | Promise<Handle>;
  addListener(event: "heartRate", cb: (e: { bpm: number }) => void): Handle | Promise<Handle>;
  addListener(event: "watchMotion", cb: (e: unknown) => void): Handle | Promise<Handle>;
};
const plugin = (): Plugin | undefined =>
  typeof window !== "undefined"
    ? (window as unknown as { Capacitor?: { Plugins?: { WorkoutSession?: Plugin } } }).Capacitor?.Plugins?.WorkoutSession
    : undefined;

export async function notifyPermission(): Promise<boolean> {
  const p = plugin();
  if (p && isNative()) return (await p.requestPermission()).granted;
  if (typeof Notification === "undefined") return false;
  if (Notification.permission === "granted") return true;
  if (Notification.permission === "denied") return false;
  return (await Notification.requestPermission()) === "granted";
}

export async function updateSession(s: SessionState) {
  const p = plugin();
  if (p && isNative()) return p.update(s);
  if (typeof Notification === "undefined" || Notification.permission !== "granted" || !("serviceWorker" in navigator)) return;
  const reg = await navigator.serviceWorker.getRegistration();
  if (!reg) return;
  const until = s.restUntil
    ? new Date(s.restUntil).toLocaleTimeString([], { hour: "numeric", minute: "2-digit", second: "2-digit" })
    : null;
  await reg.showNotification(s.title, {
    tag: "workout",
    body: [
      until ? t("workout.notify.until", { time: until }) : s.setLabel,
      t("workout.notify.next", { next: s.next }),
      s.plates,
      s.hr ? `♥ ${s.hr} bpm` : null,
    ]
      .filter(Boolean)
      .join("\n"),
    silent: true,
    requireInteraction: true,
    icon: "/icon-192.png",
    // Monochrome for the status-bar badge (Android/Chrome); the colour icon is the notification itself.
    badge: "/icon-badge.png",
    data: { url: "/app/#/workout" },
    // Web notifications can't count down, so the end of rest gets its own alert below.
  } as NotificationOptions);
}

export async function restOverAlert(next: string, alert: { sound: boolean; vibrate: boolean } = { sound: true, vibrate: true }) {
  if (isNative()) return; // the native service sounds its own alert
  if (typeof Notification === "undefined" || Notification.permission !== "granted") return;
  const reg = await navigator.serviceWorker?.getRegistration();
  await reg?.showNotification(t("workout.notify.over"), {
    tag: "rest",
    body: t("workout.notify.next", { next }),
    silent: !alert.sound && !alert.vibrate,
    vibrate: alert.vibrate ? [200, 100, 200] : undefined,
    icon: "/icon-192.png",
  } as NotificationOptions);
}

/**
 * Log set / +30 s on the native notification, and the voice and system shortcuts. `at` is when it was tapped: a tap
 * made with the app closed (or asleep in the background) reaches the app when it next runs, and is logged at its own
 * time, not then. Returns an unsubscribe function.
 */
export function onSessionAction(cb: (a: SessionAction, at?: number, data?: SessionPayload) => void): () => void {
  const p = plugin();
  if (!p || !isNative()) return () => {};
  return unlisten(p.addListener("action", (e) => cb(e.action, tapTime(e.at), tapData(e.data))));
}

/**
 * What came with a watch's tap, read field by field: a JSON string (Android keeps it as text) or an object (iOS).
 * Only numbers and short strings pass; the shortcut code then checks them against the set (watchAdjust.ts).
 */
export function tapData(d: unknown): SessionPayload | undefined {
  let o: unknown = d;
  if (typeof d === "string") {
    if (d.length > 500) return undefined;
    try {
      o = JSON.parse(d);
    } catch {
      return undefined;
    }
  }
  if (!o || typeof o !== "object") return undefined;
  const r = o as Record<string, unknown>;
  const num = (x: unknown) => (typeof x === "number" && Number.isFinite(x) ? x : undefined);
  const str = (x: unknown) => (typeof x === "string" && x.length <= 120 ? x : undefined);
  const out: SessionPayload = { key: str(r.key), kg: num(r.kg), reps: num(r.reps), ex: str(r.ex), v: num(r.v) };
  return Object.values(out).some((x) => x !== undefined) ? out : undefined;
}

/**
 * A tap's time from the native side: a real moment within the last day.
 * Up to 2 s ahead of the JS clock counts as now (native/JS skew); farther future is ignored.
 */
export function tapTime(at: unknown, now = Date.now()): number | undefined {
  if (typeof at !== "number" || !Number.isFinite(at)) return undefined;
  const t = Math.round(at);
  if (t > now + 2000) return undefined;
  if (t > now) return now;
  if (t <= now - 86400_000) return undefined;
  return t;
}

/** Heart rate from the watch app's own sensor (Wear OS or Apple Watch), about every 2 s. Returns an unsubscribe function. */
export function onWatchHeartRate(cb: (bpm: number) => void): () => void {
  const p = plugin();
  if (!p || !isNative()) return () => {};
  return unlisten(p.addListener("heartRate", (e) => cb(e.bpm)));
}

/** Motion batches from the watch app while `motion` is on (Labs, watch rep counting), read by parseWatchMotion. */
export function onWatchMotion(cb: (batch: unknown) => void): () => void {
  const p = plugin();
  if (!p || !isNative()) return () => {};
  return unlisten(p.addListener("watchMotion", cb));
}

let held = false;

/**
 * Runs `run` (Finish ending the workout) with the plain stop held back: the app-wide watcher (workoutWatch.ts) stops
 * the live notification the moment a workout ends, which would take it down before `finishSession` can leave its
 * final "Workout done" state. The caller must call `finishSession` or `stopSession` afterwards.
 */
export function holdStop<T>(run: () => T): T {
  held = true;
  try {
    return run();
  } finally {
    held = false;
  }
}

/**
 * Finish: the notification and Live Activity end on a "Workout done" state that stays a few minutes (SUMMARY_MINUTES
 * on each platform), then goes by itself. `done` is what the watches celebrate as the workout leaves them. Without a
 * summary, or on the web, it's a plain stop (watches still get `done` when present).
 */
export async function finishSession(opts?: { summary?: SessionSummaryCard; done?: WatchMoment }) {
  const p = plugin();
  if (p && isNative() && (opts?.summary || opts?.done)) return p.stop({ summary: opts.summary, done: opts.done });
  return stopSession(opts?.done);
}

/**
 * Ends the live notification and the watches' workout. `done` is the summary the watches show as it ends ("Workout
 * done", watchCelebrate.ts watchDone); without it (Discard, a forgotten workout) they go straight back to idle.
 */
export async function stopSession(done?: WatchMoment) {
  if (held) return;
  const p = plugin();
  if (p && isNative()) return done ? p.stop({ done }) : p.stop();
  const reg = typeof navigator !== "undefined" ? await navigator.serviceWorker?.getRegistration() : undefined;
  for (const n of (await reg?.getNotifications()) ?? []) n.close();
}
