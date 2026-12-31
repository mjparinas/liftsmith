import type { IconName } from "@/components/app/icons";

import type { UnlockId } from "./unlocks";

// What's new in the app (Melvin, 2026-11-19: "add similar whats new button for the latest changes";
// docs/decisions/whats-new.md). One entry per release, newest first: each change is a kind (New, Better, Fixed),
// an icon and its words in the language catalogues (`wn.c.<id>.title` and `wn.c.<id>.body` in
// src/locales/text/wn.ts, all ten languages). Settings › Help › Version opens the newest release, and Today shows
// a small note once after an update (WhatsNew.tsx). The public /whats-new/ page reads the same releases in English
// (src/lib/whatsNew.ts), so one list feeds both.
//
// A change that waits for an unlock (unlocks.ts) names it, and a lifter who hasn't opened it yet doesn't see it:
// the note never advertises what a new lifter can't reach. `gate` hides it where it can't apply.

export type NewsKind = "new" | "better" | "fixed";
/** Where a change applies: `community` while the community board is on, `adult` not for under-18s, `native` in the phone apps. */
export type NewsGate = "community" | "adult" | "native";

export interface AppChange {
  /** Unique across every release; its words are `wn.c.<id>.title` and `.body`. */
  id: string;
  kind: NewsKind;
  icon: IconName;
  unlock?: UnlockId;
  gate?: NewsGate;
  /**
   * Where to try it, as the app's hash without "#/" ("connections", "challenge/squat~beginner"): the change's card
   * becomes the one button that closes the sheet and opens it (2026-12-07). Left out for changes with nowhere to go.
   */
  route?: string;
}

export interface AppRelease {
  /**
   * The app version it ships as (package.json, docs/decisions/app-versions.md). A feature bumps the minor version
   * and a fix the patch; several bumps between two promotions share one release, which takes the newest version.
   */
  version: string;
  /**
   * The day it reached the apps (ISO, Pacific time): also the anchor on /whats-new/. Use that Pacific day, or the
   * next promotion's Pacific day while the release is still waiting. Never add one to the previous release's day.
   */
  day: string;
  /** English, for the website's page only. */
  headline: string;
  changes: readonly AppChange[];
}

export const KINDS: readonly NewsKind[] = ["new", "better", "fixed"];

/**
 * Newest first. Add a release at the top when a promotion ships something a lifter will notice, with the version it
 * ships as and the Pacific day it reaches the apps (or the next promotion's Pacific day while it waits). Never add
 * one to the previous release's day. A change landing before that promotion joins the top release and moves its
 * version up.
 */
export const RELEASES: readonly AppRelease[] = [
  {
    version: "0.85.3",
    day: "2026-12-31",
    headline: "Burpees, mountain climbers and more stay above the floor, and What's new on the right day",
    changes: [
      { id: "burpeeFloor", kind: "fixed", icon: "dumbbell", route: "exercise/burpee" },
      { id: "climberStride", kind: "fixed", icon: "dumbbell", route: "exercise/mountain-climber" },
      { id: "newsDay", kind: "fixed", icon: "calendar", route: "settings" },
    ],
  },
  {
    version: "0.85.0",
    day: "2026-12-30",
    headline: "Swap or exclude exercises from Today, smarter adaptive targets, and a new 3D lifter",
    changes: [
      { id: "todaySwapExclude", kind: "new", icon: "swap", route: "today" },
      { id: "adaptiveTargets", kind: "better", icon: "target", route: "today" },
      { id: "deadBugReps", kind: "fixed", icon: "clock", route: "exercise/dead-bug" },
      { id: "plankUpDownReps", kind: "fixed", icon: "clock", route: "exercise/plank-up-down" },
      { id: "pulseReps", kind: "fixed", icon: "clock", route: "exercise/squat-pulse" },
      { id: "kickReps", kind: "fixed", icon: "clock", route: "exercise/flutter-kicks" },
      { id: "kneeCurlSkip", kind: "fixed", icon: "dumbbell", route: "injuries" },
      { id: "wristPlankSkip", kind: "fixed", icon: "dumbbell", route: "injuries" },
      { id: "swapHoldReps", kind: "fixed", icon: "dumbbell", route: "injuries" },
      { id: "setupFreePreview", kind: "fixed", icon: "dumbbell" },
      { id: "weekPlanStart", kind: "fixed", icon: "calendar" },
      { id: "keepRunningWorkout", kind: "fixed", icon: "dumbbell" },
      { id: "levelChipQuiet", kind: "fixed", icon: "trophy", unlock: "awards" },
      { id: "firstTodayQuiet", kind: "fixed", icon: "calendar" },
      { id: "nextSetAfterSkip", kind: "fixed", icon: "clock" },
      { id: "rearDeltFlyBells", kind: "fixed", icon: "dumbbell", route: "exercise/rear-delt-fly" },
      { id: "athleteFigure", kind: "new", icon: "recovery" },
      { id: "sonosPhoneVolume", kind: "better", icon: "volume", unlock: "more", route: "connections" },
      { id: "firstWorkoutMatch", kind: "fixed", icon: "dumbbell" },
      { id: "reorderBelow", kind: "fixed", icon: "list" },
      { id: "strengthBoxes", kind: "fixed", icon: "trophy", route: "tools/strength" },
      { id: "tBarSolidPlates", kind: "fixed", icon: "dumbbell" },
      { id: "chestPressTurns", kind: "better", icon: "dumbbell" },
      { id: "ezBarVisible", kind: "fixed", icon: "dumbbell" },
      { id: "suitcaseBothSides", kind: "fixed", icon: "sides" },
      { id: "tBarRowDemo", kind: "fixed", icon: "dumbbell" },
      { id: "undoRestBack", kind: "fixed", icon: "undo" },
      { id: "restNoLog", kind: "better", icon: "clock" },
      { id: "wearRound", kind: "fixed", icon: "watch", gate: "native" },
    ],
  },
  {
    version: "0.80.5",
    day: "2026-12-19",
    headline: "Streak emails stop saying zero workouts after you’ve trained",
    changes: [{ id: "streakMailZero", kind: "fixed", icon: "flame", route: "settings" }],
  },
  {
    version: "0.80.4",
    day: "2026-12-19",
    headline: "Sonos volume only moves when you drag the knob",
    changes: [{ id: "sonosDragVolume", kind: "fixed", icon: "volume", unlock: "more", route: "connections" }],
  },
  {
    version: "0.80.3",
    day: "2026-12-18",
    headline: "Body opens at once, with the figure a moment later",
    changes: [{ id: "bodyFigureFast", kind: "fixed", icon: "bolt", route: "recovery" }],
  },
  {
    version: "0.80.1",
    day: "2026-12-17",
    headline: "1.25 lb microplates on home gyms, and add any change-plate size under Plates",
    changes: [
      { id: "todayBodyFast", kind: "fixed", icon: "bolt" },
      { id: "microPlates", kind: "better", icon: "dumbbell", route: "gym" },
    ],
  },
  {
    version: "0.79.4",
    day: "2026-12-16",
    headline: "Lift pictures on Today stay small beside each exercise. Billing, logging and coaching notes stay honest",
    changes: [
      { id: "crossBodyElbow", kind: "fixed", icon: "dumbbell" },
      { id: "planStillSize", kind: "fixed", icon: "dumbbell", route: "today" },
      { id: "webCancel", kind: "fixed", icon: "dollar", route: "account" },
      { id: "androidTapResume", kind: "fixed", icon: "bell", gate: "native", route: "today" },
      { id: "coachNoteBleed", kind: "fixed", icon: "people", route: "trainer" },
      { id: "deloadBase", kind: "fixed", icon: "dumbbell", route: "today" },
      { id: "midInjuryHold", kind: "fixed", icon: "bandage", route: "today" },
      { id: "pregAvoidMore", kind: "fixed", icon: "heart", route: "settings/body" },
      { id: "doneReplace", kind: "fixed", icon: "check", route: "today" },
      { id: "autoPostOnce", kind: "fixed", icon: "people", unlock: "friends", route: "today" },
      { id: "newForYouStay", kind: "fixed", icon: "sparkle", route: "today" },
      { id: "syncOrphan", kind: "fixed", icon: "offline", route: "account" },
    ],
  },
  {
    version: "0.79.0",
    day: "2026-12-15",
    headline: "Today’s plan shows mini lift images, and logged sets stay put",
    changes: [
      { id: "planStills", kind: "better", icon: "dumbbell", route: "today" },
      { id: "setDurable", kind: "fixed", icon: "dumbbell", route: "today" },
      { id: "bgLogSet", kind: "fixed", icon: "bell", gate: "native", route: "today" },
      { id: "challengeWeight", kind: "fixed", icon: "dumbbell", route: "today" },
      { id: "restEffort", kind: "fixed", icon: "dumbbell", route: "today" },
      { id: "voiceLogHang", kind: "fixed", icon: "mic", gate: "native", route: "labs" },
      { id: "doneReplay", kind: "fixed", icon: "gift", unlock: "seasons", route: "today" },
      { id: "ezBarDemo", kind: "fixed", icon: "dumbbell" },
      { id: "warmupLastTime", kind: "fixed", icon: "dumbbell", route: "today" },
      { id: "weekCountMail", kind: "fixed", icon: "bell", route: "settings" },
      { id: "todayLevelAwards", kind: "better", icon: "trophy", unlock: "awards", route: "today" },
      { id: "todayFlameStreak", kind: "better", icon: "flame", route: "today" },
      { id: "todayCoachIcon", kind: "better", icon: "sparkle", gate: "adult", route: "today" },
      { id: "forgedCoachChip", kind: "fixed", icon: "trophy", route: "forged" },
      { id: "coachMore", kind: "better", icon: "sparkle", gate: "adult", route: "today" },
      { id: "coachChat", kind: "better", icon: "sparkle", gate: "adult", route: "today" },
      { id: "coachHistory", kind: "better", icon: "sparkle", gate: "adult", route: "today" },
      { id: "coachWorkout", kind: "better", icon: "sparkle", gate: "adult", route: "today" },
      { id: "coachRestAsk", kind: "new", icon: "sparkle", gate: "adult", route: "today" },
      { id: "chatTimes", kind: "better", icon: "chat" },
      { id: "coachCreditsSoon", kind: "better", icon: "sparkle", gate: "adult", route: "today" },
      { id: "coachStats", kind: "better", icon: "sparkle", gate: "adult", route: "today" },
      { id: "coachRecovery", kind: "fixed", icon: "sparkle", gate: "adult", route: "settings/coach" },
      { id: "coachFacts", kind: "fixed", icon: "sparkle", gate: "adult", route: "today" },
      { id: "teamSetup", kind: "fixed", icon: "people", route: "trainer" },
      { id: "assistantMore", kind: "better", icon: "chat", gate: "adult", route: "connections" },
    ],
  },
  {
    version: "0.72.1",
    day: "2026-12-09",
    headline: "Clearer reminder emails, and dumbbell good mornings look right",
    changes: [
      { id: "dbGoodMorning", kind: "fixed", icon: "dumbbell", route: "exercise/db-good-morning" },
      { id: "retentionEmail", kind: "better", icon: "bell", route: "settings" },
    ],
  },
  {
    version: "0.71.3",
    day: "2026-12-09",
    headline: "Liftsmith Coach sits clearer on the phone, and Today’s greeting fits",
    changes: [
      { id: "todayGreeting", kind: "fixed", icon: "today", route: "today" },
      { id: "coachStream", kind: "better", icon: "sparkle", gate: "adult", route: "today" },
      { id: "coachLauncher", kind: "better", icon: "sparkle", gate: "adult", route: "today" },
      { id: "coachTone", kind: "better", icon: "chat", gate: "adult", route: "today" },
      { id: "coachDiscover", kind: "better", icon: "sparkle", gate: "adult", route: "today" },
      { id: "coachHarden", kind: "fixed", icon: "sparkle", gate: "adult", route: "today" },
      { id: "coachAdapt", kind: "better", icon: "sparkle", gate: "adult", route: "today" },
    ],
  },
  {
    version: "0.71.1",
    day: "2026-12-08",
    headline: "Liftsmith Coach’s sheet clears the phone’s nav bar",
    changes: [{ id: "coachSheetSafe", kind: "fixed", icon: "sparkle", gate: "adult", route: "today" }],
  },
  {
    version: "0.71.0",
    day: "2026-12-08",
    headline: "Rate Liftsmith from Help, and store rating asks wait for happier milestones",
    changes: [
      { id: "rateMoments", kind: "better", icon: "star", gate: "native", route: "settings" },
      { id: "rateSettings", kind: "new", icon: "star", route: "settings" },
    ],
  },
  {
    version: "0.70.0",
    day: "2026-12-08",
    headline: "Liftsmith Coach: an AI coach in the app that knows your training and suggests changes you confirm",
    changes: [{ id: "liftsmithCoach", kind: "new", icon: "sparkle", gate: "adult", route: "today" }],
  },
  {
    version: "0.69.2",
    day: "2026-12-08",
    headline: "Largest text no longer pushes the workout sideways",
    changes: [{ id: "workoutLargeText", kind: "fixed", icon: "dumbbell", route: "today" }],
  },
  {
    version: "0.69.1",
    day: "2026-12-08",
    headline: "More Official Plans for trap bars, quiet homes and short sessions — plus save counts that shape Popular",
    changes: [
      { id: "planPhaseC", kind: "new", icon: "layers", route: "plans" },
      { id: "planUsageRank", kind: "better", icon: "search", route: "plans" },
    ],
  },
  {
    version: "0.68.0",
    day: "2026-12-08",
    headline: "A bigger free Official Plans shelf, From Liftsmith days in the library, and save counts",
    changes: [
      { id: "planFreeShelf", kind: "better", icon: "layers", route: "plans" },
      { id: "librarySeed", kind: "new", icon: "search", route: "library" },
      { id: "planSaves", kind: "new", icon: "star", route: "plans" },
    ],
  },
  {
    version: "0.67.0",
    day: "2026-12-08",
    headline: "Find Official Plans by days, kind and tags — and keep a standing program while you do a one-off day",
    changes: [
      { id: "planFilters", kind: "new", icon: "search", route: "plans" },
      { id: "programVsRoutine", kind: "better", icon: "layers", route: "today" },
      { id: "libraryLevel", kind: "better", icon: "search", route: "library" },
    ],
  },
  {
    version: "0.66.0",
    day: "2026-12-08",
    headline: "Quiet moments that say more: ordinary finishes, rest days, Forged, and clearer Plans",
    changes: [
      { id: "planTags", kind: "better", icon: "layers", route: "plans" },
      { id: "quietMoments", kind: "better", icon: "sparkle", route: "today" },
      { id: "musicIdle", kind: "fixed", icon: "speaker", gate: "native", route: "today" },
      { id: "forged", kind: "new", icon: "sparkle", route: "forged" },
      { id: "forgedJuice", kind: "better", icon: "sparkle", route: "forged" },
      { id: "forgedHome", kind: "better", icon: "calendar", route: "today" },
      { id: "forgedFill", kind: "better", icon: "sparkle", route: "forged" },
      { id: "forgedChallengeCta", kind: "better", icon: "sparkle", route: "forged" },
      { id: "forgedRibbon", kind: "fixed", icon: "sparkle", route: "forged" },
      { id: "forgedShot", kind: "fixed", icon: "share", gate: "native", route: "forged" },
      { id: "forgedLiftedFit", kind: "fixed", icon: "dumbbell", route: "forged" },
      { id: "forgedTurnBack", kind: "fixed", icon: "sparkle", route: "forged" },
      { id: "plateFaceSmall", kind: "better", icon: "dumbbell" },
      { id: "hexDumbbells", kind: "better", icon: "dumbbell" },
    ],
  },
  {
    version: "0.62.1",
    day: "2026-12-07",
    headline:
      "The app notices more: a met weekly goal, plate weights on the 3D bar, a clearer anvil-and-barbell mark, and a friend following back",
    changes: [
      { id: "goalMoments", kind: "new", icon: "flame" },
      { id: "widgetDone", kind: "new", icon: "check", gate: "native" },
      { id: "plateFaceLabels", kind: "better", icon: "dumbbell" },
      { id: "restReasons", kind: "better", icon: "dumbbell" },
      { id: "savesSay", kind: "better", icon: "trophy" },
      { id: "awardsNew", kind: "better", icon: "medal", unlock: "awards", route: "awards" },
      { id: "friendsWarmth", kind: "new", icon: "people", unlock: "friends", route: "friends" },
      { id: "settingsSay", kind: "better", icon: "bell" },
      { id: "androidFeel", kind: "better", icon: "sparkle", gate: "native" },
      { id: "iconMark", kind: "better", icon: "sparkle" },
      { id: "crossBodyCurl", kind: "fixed", icon: "dumbbell" },
      { id: "plateLabels", kind: "fixed", icon: "dumbbell" },
    ],
  },
  {
    version: "0.60.0",
    day: "2026-12-07",
    headline:
      "A richer live workout on the lock screen, Forge Score measured against real lifters when we have them, a fresh look for the widgets, and on Android a personal best no longer turns the screen white",
    changes: [
      { id: "forgeLive", kind: "better", icon: "medal" },
      { id: "lockScreenDone", kind: "new", icon: "check", gate: "native" },
      { id: "liveLogInPlace", kind: "better", icon: "dumbbell", gate: "native" },
      { id: "liveSegBar", kind: "better", icon: "layers", gate: "native" },
      { id: "widgetLook", kind: "better", icon: "sparkle", gate: "native" },
      { id: "prCrash", kind: "fixed", icon: "trophy" },
    ],
  },
  {
    version: "0.58.1",
    day: "2026-12-05",
    headline: "Workout and Friends notifications get clearer titles and fresher wording",
    changes: [{ id: "pushNotify", kind: "better", icon: "bell" }],
  },
  {
    version: "0.58.0",
    day: "2026-12-05",
    headline: "Desktop web: keyboard search, rest in the tab title, a floating rest timer, and a richer install",
    changes: [
      { id: "deskKeys", kind: "new", icon: "search" },
      { id: "restTitle", kind: "new", icon: "clock" },
      { id: "floatRest", kind: "new", icon: "layers" },
      { id: "webInstall", kind: "better", icon: "share" },
      { id: "notifyOpen", kind: "fixed", icon: "bell" },
    ],
  },
  {
    version: "0.57.1",
    day: "2026-12-05",
    headline: "Friendlier empty and offline screens, an Up late greeting, and a little more feel around the edges",
    changes: [
      { id: "edgesEmpty", kind: "better", icon: "sparkle" },
      { id: "edgesNight", kind: "better", icon: "moon" },
      { id: "edgesFeel", kind: "better", icon: "bolt" },
    ],
  },
  {
    version: "0.57.0",
    day: "2026-12-05",
    headline: "Milestones get their moment: first workout, count and plate clubs, finished blocks, and saves that say so",
    changes: [
      { id: "milestones", kind: "new", icon: "flag" },
      { id: "savedSays", kind: "better", icon: "check" },
    ],
  },
  {
    version: "0.56.0",
    day: "2026-12-05",
    headline:
      "Celebration buzzes that feel like the moment, home-screen quick actions and Spotlight search on iPhone, widgets that follow light and dark, and a cleaner Android splash with predictive back",
    changes: [
      { id: "richHaptics", kind: "better", icon: "sparkle", gate: "native" },
      { id: "systemSearch", kind: "new", icon: "search", gate: "native" },
      { id: "widgetPolish", kind: "better", icon: "layers", gate: "native" },
      { id: "iosQuickActions", kind: "new", icon: "bolt", gate: "native" },
      { id: "androidSplashBack", kind: "better", icon: "phone", gate: "native" },
    ],
  },
  {
    version: "0.55.0",
    day: "2026-12-05",
    headline:
      "Celebration and polish on your wrist: personal bests and Workout done on Wear OS, Apple Watch and Garmin, plus ongoing status, weekly goal on the complication, Always On and Double Tap",
    changes: [
      { id: "watchCelebrate", kind: "new", icon: "trophy", gate: "native" },
      { id: "wearOngoing", kind: "better", icon: "watch", gate: "native" },
      { id: "appleWatchPolish", kind: "better", icon: "watch", gate: "native" },
    ],
  },
  {
    version: "0.54.1",
    day: "2026-12-05",
    headline:
      "Bumper plates: tell Liftsmith your gym has them and every bar shows same-size plates in Olympic colours; a heart rate line that moves smoothly in real time; and the workout's 3D figure no longer flickers on Android",
    changes: [
      { id: "bumperPlates", kind: "new", icon: "dumbbell" },
      { id: "hrSmooth", kind: "better", icon: "heart" },
      { id: "demoFlicker", kind: "fixed", icon: "dumbbell" },
    ],
  },
  {
    version: "0.53.0",
    day: "2026-12-05",
    headline:
      "Buy personal Pro once on the website for the life of the service; connect your own AI assistant; Forge Score with Bring up, share and Friends; and about two hundred Official Plans to browse, like and rank For you",
    changes: [
      { id: "lifetimePro", kind: "new", icon: "sparkle" },
      { id: "aiAssistant", kind: "new", icon: "chat", gate: "adult" },
      { id: "forgeScore", kind: "new", icon: "medal" },
      { id: "forgeFocus", kind: "better", icon: "target" },
      { id: "forgeFriends", kind: "new", icon: "people", unlock: "friends", gate: "adult" },
      { id: "officialPlans", kind: "new", icon: "layers" },
    ],
  },
  {
    version: "0.49.0",
    day: "2026-12-05",
    headline:
      "Voice messages and GIFs in coach chat, Keep it simple for game chrome, later sets adapt mid-workout, Just 1 lift on the streak reminder, Awards is easier to scan, and the 3D figure's view buttons and grips are fixed",
    changes: [
      { id: "coachVoice", kind: "new", icon: "mic" },
      { id: "chatGifs", kind: "new", icon: "image" },
      { id: "keepItSimple", kind: "new", icon: "settings" },
      { id: "midWorkoutAdjust", kind: "new", icon: "sparkle" },
      { id: "oneLiftNotif", kind: "new", icon: "bell", gate: "native" },
      { id: "awardsUsability", kind: "better", icon: "trophy", unlock: "awards" },
      { id: "demoViews", kind: "fixed", icon: "compass" },
      { id: "demoGrips", kind: "fixed", icon: "dumbbell" },
    ],
  },
  {
    version: "0.46.2",
    day: "2026-12-02",
    headline:
      "Tools opens as a rack assistant with on-the-floor tools first, a clearer Friends tab, and Why these muscles on Today in words with a link to Body for the recovery map",
    changes: [
      { id: "toolsLayout", kind: "better", icon: "dumbbell" },
      { id: "friendsDistill", kind: "better", icon: "people", unlock: "friends" },
      { id: "todayWhyMuscles", kind: "better", icon: "recovery" },
    ],
  },
  {
    version: "0.45.1",
    day: "2026-12-02",
    headline: "Wear OS workout screen shows a scrollbar when you scroll",
    changes: [{ id: "wearScrollbar", kind: "fixed", icon: "watch", gate: "native" }],
  },
  {
    version: "0.45.0",
    day: "2026-12-02",
    headline:
      "Faster setup with three focused questions and a first-workout preview, lifter skins in Settings › Look and feel, and clearer male and female 3D figures",
    changes: [
      { id: "setupStreamline", kind: "better", icon: "sparkle" },
      { id: "lifterSkins", kind: "new", icon: "sparkle" },
      { id: "figureAnatomy", kind: "fixed", icon: "people" },
    ],
  },
  {
    version: "0.43.1",
    day: "2026-11-30",
    headline:
      "More of the classic barbell lifts in adaptive workouts, earn a missed week back with one extra workout, Plan my week with reminders that quote your plan, Just 1 lift on low-energy days (with one tap to unfold the rest), lock in your next session on Done, smarter open-loop reminders, peak-window notes, identity streaks, reminders at your usual time and a clean slate with an easier first week after a break",
    changes: [
      { id: "classicLifts", kind: "better", icon: "dumbbell" },
      { id: "earnWeekBack", kind: "new", icon: "flame", unlock: "awards" },
      { id: "planWeek", kind: "new", icon: "calendar" },
      { id: "habitHooks", kind: "new", icon: "flame" },
      { id: "usualTime", kind: "better", icon: "bell" },
      { id: "freshStart", kind: "new", icon: "sparkle" },
    ],
  },
  {
    version: "0.39.0",
    day: "2026-11-27",
    headline: "Lift mastery stars for every exercise, with figure colours, share card frames and profile titles to unlock",
    changes: [{ id: "mastery", kind: "new", icon: "star" }],
  },
  {
    version: "0.38.0",
    day: "2026-11-27",
    headline:
      "30-day challenges with the day's number on Today, a free workout generator on the website, share any best or max as a card, exercise charts with new bests in gold, website widgets for gym owners, print any routine on one page, and start hold timers on your watch",
    changes: [
      { id: "thirtyDay", kind: "new", icon: "calendar" },
      { id: "workoutGenerator", kind: "new", icon: "globe" },
      { id: "shareStats", kind: "new", icon: "share" },
      { id: "liftCharts", kind: "better", icon: "chart" },
      { id: "timerSeconds", kind: "better", icon: "hourglass" },
      { id: "gymWidgets", kind: "new", icon: "link" },
      { id: "printRoutine", kind: "new", icon: "print" },
      { id: "watchHoldTimer", kind: "new", icon: "watch" },
      { id: "watchSecond", kind: "fixed", icon: "watch" },
      { id: "smoothBar", kind: "better", icon: "hourglass" },
    ],
  },
  {
    version: "0.31.0",
    day: "2026-11-26",
    headline:
      "Workouts on your watch with your phone away, and bar speed from your wrist: your watch measures each rep, buzzes when it's time to end the set and tunes your first weight",
    changes: [
      { id: "watchAlone", kind: "new", icon: "watch", gate: "native" },
      { id: "watchSpeed", kind: "new", icon: "watch", unlock: "more", gate: "native" },
    ],
  },
  {
    version: "0.29.0",
    day: "2026-11-26",
    headline:
      "Coach programs run in phases with a one-tap deload, coaches can set reps and tweak a program for one client, lifters see it on Today, a program can run in order, 13 new stretches, changing, rating and hands-free sets on the watch, today's workout on your watch face, and Machine taken in one tap",
    changes: [
      { id: "watchToday", kind: "new", icon: "watch", gate: "native" },
      { id: "machineTaken", kind: "new", icon: "swap" },
      { id: "watchAdjust", kind: "new", icon: "watch", gate: "native" },
      { id: "watchAuto", kind: "new", icon: "watch", unlock: "more", gate: "native" },
      { id: "programPhases", kind: "new", icon: "layers" },
      { id: "programTweaks", kind: "new", icon: "people" },
      { id: "programAthlete", kind: "new", icon: "calendar" },
      { id: "programInOrder", kind: "new", icon: "layers" },
      { id: "moreStretches", kind: "new", icon: "stretch" },
      { id: "chatInPlace", kind: "better", icon: "chat" },
      { id: "coachNoteTop", kind: "fixed", icon: "chat" },
      { id: "siteLinks", kind: "fixed", icon: "link", gate: "native" },
    ],
  },
  {
    version: "0.20.1",
    day: "2026-11-25",
    headline: "My team for school athletes, and coaches lay out programs on a week and a month with Auto-arrange",
    changes: [
      { id: "myTeam", kind: "new", icon: "trophy" },
      { id: "programBuilder", kind: "new", icon: "calendar" },
      { id: "teamAdd", kind: "fixed", icon: "people" },
      { id: "programDays", kind: "fixed", icon: "layers" },
      { id: "legCurlWeights", kind: "better", icon: "dumbbell" },
    ],
  },
  {
    version: "0.18.1",
    day: "2026-11-25",
    headline: "Stop coaching and turn off its tools from Coaching setup",
    changes: [
      { id: "coachCalendar", kind: "new", icon: "calendar" },
      { id: "stopCoach", kind: "fixed", icon: "people" },
    ],
  },
  {
    version: "0.17.0",
    day: "2026-11-24",
    headline: "Personal trainers, sports coaches and physios each see the tools that fit their role",
    changes: [{ id: "coachRoles", kind: "better", icon: "people" }],
  },
  {
    version: "0.16.0",
    day: "2026-11-24",
    headline: "Assign a season program to clients or a school team, with a calendar of who has lifted",
    changes: [{ id: "assignProgram", kind: "new", icon: "layers" }],
  },
  {
    version: "0.15.0",
    day: "2026-11-24",
    headline: "Amy voice for the voice coach, and check for updates from Settings on the phones",
    changes: [
      { id: "voiceAmy", kind: "new", icon: "speaker" },
      { id: "checkUpdates", kind: "new", icon: "repeat", gate: "native" },
    ],
  },
  {
    version: "0.13.0",
    day: "2026-11-22",
    headline:
      "Gentle rehab without a physio, rehab routines shaped with reps and cues, a choice when a program is taken back, and Pro for active club leaders",
    changes: [
      { id: "rehabSelf", kind: "new", icon: "bandage" },
      { id: "rehabShape", kind: "new", icon: "edit" },
      { id: "rehabEnd", kind: "new", icon: "undo" },
      { id: "campusClubs", kind: "new", icon: "people", unlock: "friends" },
    ],
  },
  {
    version: "0.12.0",
    day: "2026-11-20",
    headline:
      "Pregnancy and postpartum mode, five new training seasons, a number on the app icon, workouts from other apps, form videos, a routine library, team sessions for school coaches, every location of a gym chain, insights for gym owners and Undo after deleting a workout",
    changes: [
      { id: "pregnancy", kind: "new", icon: "heart" },
      { id: "seasonPlan", kind: "new", icon: "medal", unlock: "seasons" },
      { id: "iconBadge", kind: "new", icon: "bell" },
      { id: "outsideWorkouts", kind: "new", icon: "bolt", gate: "native" },
      { id: "formVideos", kind: "new", icon: "camera", gate: "adult" },
      { id: "routineLibrary", kind: "new", icon: "search" },
      { id: "teamSession", kind: "new", icon: "people" },
      { id: "gymChains", kind: "new", icon: "gym" },
      { id: "gymInsights", kind: "new", icon: "chart" },
      { id: "deleteWorkout", kind: "better", icon: "trash" },
      { id: "landmineEnd", kind: "fixed", icon: "dumbbell" },
      { id: "sonosVolume", kind: "better", icon: "volume", unlock: "more" },
    ],
  },
  {
    version: "0.2.0",
    day: "2026-11-20",
    headline: "Open now in the gym finder, a map-first finder and search in Settings",
    changes: [
      { id: "openNow", kind: "new", icon: "clock" },
      { id: "settingsSearch", kind: "new", icon: "search" },
      { id: "mapFinder", kind: "better", icon: "pin" },
    ],
  },
  {
    version: "0.1.0",
    day: "2026-11-19",
    headline: "Training seasons, a community board, club chat, automatic supersets and ten languages",
    changes: [
      { id: "seasons", kind: "new", icon: "medal", unlock: "seasons" },
      { id: "community", kind: "new", icon: "lightbulb", gate: "community" },
      { id: "crew", kind: "new", icon: "people", unlock: "friends", gate: "adult" },
      { id: "classes", kind: "new", icon: "calendar" },
      { id: "faults", kind: "new", icon: "eye" },
      { id: "widgets", kind: "new", icon: "phone", gate: "native" },
      { id: "supersets", kind: "better", icon: "layers", unlock: "more" },
      { id: "fitTests", kind: "better", icon: "chart" },
      { id: "getReady", kind: "better", icon: "stretch" },
      { id: "machineSteps", kind: "better", icon: "dumbbell" },
      { id: "figures", kind: "better", icon: "repeat" },
      { id: "languages", kind: "better", icon: "globe" },
      { id: "checkins", kind: "better", icon: "camera" },
      { id: "jumps", kind: "fixed", icon: "bolt" },
      { id: "sides", kind: "fixed", icon: "sides" },
    ],
  },
];

export const LATEST: AppRelease = RELEASES[0]!;

/** What this lifter can see right now. */
export interface NewsView {
  unlocked: (id: UnlockId) => boolean;
  community: boolean;
  teen: boolean;
  native: boolean;
}

export function visibleChanges(release: AppRelease, v: NewsView): AppChange[] {
  return release.changes.filter((c) => {
    if (c.unlock && !v.unlocked(c.unlock)) return false;
    if (c.gate === "community") return v.community;
    if (c.gate === "adult") return !v.teen;
    if (c.gate === "native") return v.native;
    return true;
  });
}

export function countKinds(changes: readonly AppChange[]): Record<NewsKind, number> {
  const n: Record<NewsKind, number> = { new: 0, better: 0, fixed: 0 };
  for (const c of changes) n[c.kind]++;
  return n;
}

/** The newest release this device has seen, on the device only (the `liftsmith.` prefix is wiped on sign out). */
export const SEEN_KEY = "liftsmith.whatsNew";

/** A release identity changes when a same-day promotion ships a new app version. */
export function releaseKey(release: Pick<AppRelease, "version" | "day"> = LATEST): string {
  return `${release.version}:${release.day}`;
}

export function readSeen(): string | null {
  try {
    return localStorage.getItem(SEEN_KEY);
  } catch {
    return null;
  }
}

export function markSeen(key: string = releaseKey()): void {
  try {
    localStorage.setItem(SEEN_KEY, key);
  } catch {
    // Private mode: the note may show again, which is harmless.
  }
}

/**
 * What Today does with the newest release: `show` the note once to a lifter who has trained and not seen it,
 * `mark` it seen for a lifter with no workouts yet (everything is new to them, so there's nothing to announce),
 * or `none`. A first setup marks it too (Onboarding.tsx).
 */
export function autoAction(seen: string | null, latestKey: string, workouts: number): "show" | "mark" | "none" {
  if (seen === latestKey) return "none";
  return workouts > 0 ? "show" : "mark";
}
