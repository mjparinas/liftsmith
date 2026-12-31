// State model for the interactive Liftsmith simulator (/simulator/).
// Pure TypeScript state with deterministic cloning so guided lessons can step backward,
// "Show me" can recover if the visitor explored freely, and any of the 193 features can jump straight in.

import type { Muscle, Unit } from "@/lib/types";

import { DEFAULT_PLAN_IDS, type SimGym } from "./data";

export type SimDevice = "phone" | "watch" | "desktop";

export type SimScreen =
  | "today"
  | "workout"
  | "done"
  | "body"
  | "progress"
  | "friends"
  | "awards"
  | "programs"
  | "gyms"
  | "coaching"
  | "settings"
  | "labs"
  | "connections"
  | "data"
  | "community"
  | "recap"
  | "forged"
  | "stretch"
  | "widgets";

export type SimSheet =
  | null
  | "demo"
  | "swap"
  | "lockscreen"
  | "planWeek"
  | "whyCall"
  | "coachAi"
  | "shareCard"
  | "fitnessTest"
  | "printPlan"
  | "cameraLab"
  | "whatsNew";

export type EarnedThemeId = "midnight" | "forge" | "glacier" | "aurora" | "royal";

export interface SimRoutineDraft {
  name: string;
  exercises: string[];
  supersetPair: boolean;
  warmupPart: boolean;
  cooldownPart: boolean;
  published: boolean;
}

export interface SimState {
  device: SimDevice;
  unit: Unit;
  theme: "dark" | "light";
  earnedTheme: EarnedThemeId;
  plateFinish: "classic" | "ember" | "chrome";
  skin: "classic" | "obsidian" | "aurora";
  cvd: boolean;
  moreContrast: boolean;
  textScale: "default" | "large" | "largest";
  oneHand: "off" | "right" | "left";
  bigNumbers: boolean;
  leanMode: boolean;
  keepSimple: boolean;
  liteDemos: boolean;
  langName: string;

  screen: SimScreen;
  /** Sub-section within multi-tab screens (e.g. body: muscles|health, coaching: trainer|physio|school|team, friends: feed|club|challenges|invite, programs: plans|builder|library|challenges|exercises). */
  subTab: string;
  sheet: SimSheet;
  settingsSection: "all" | "look" | "workout" | "reminders" | "calendar";
  settingsQuery: string;
  reminders: Record<string, boolean>;

  // Today & Planning
  gymId: SimGym["id"];
  call: "push" | "normal" | "easy";
  feel: "great" | "okay" | "low" | "sore";
  minutes: number;
  justOneLift: boolean;
  autoSupersets: boolean;
  warmupPartOn: boolean;
  cooldownPartOn: boolean;
  split: "adaptive" | "ppl" | "upperLower" | "fullBody";
  planIds: string[];
  starredIds: string[];
  excludeOnSwap: boolean;
  weekDays: string[];
  freshStartBanner: boolean;
  coachAssignedBanner: boolean;
  injuryShoulder: boolean;
  rehabMode: "none" | "physio" | "self" | "done" | "ended";
  cyclePhase: "off" | "follicular" | "luteal";
  pregnancyMode: "off" | "trimester2" | "postpartum";
  goalTargetKg: number;
  doneToday: boolean;
  nextLockedDay: string | null;

  // Active Workout
  exIndex: number;
  setIndex: number;
  weightDelta: number;
  repsDelta: number;
  setType: "warmup" | "working" | "drop" | "restPause";
  workoutPhase: "set" | "rest" | "hold";
  restLeft: number;
  holdLeft: number;
  holdRunning: boolean;
  heartRate: number;
  hrRestAuto: boolean;
  effortRir: number | null;
  midAdjustedNote: string | null;
  voiceCoachOn: boolean;
  voiceAmy: boolean;
  musicPlaying: boolean;
  sonosConnected: boolean;
  breathingOpen: boolean;
  crateOpened: boolean;
  prMoment: boolean;

  // Body & Progress
  pickedMuscle: Muscle;
  bodyWeightKg: number;
  bodyFatPct: number;
  shapeLikeMe: boolean;
  plateauFixed: boolean;
  sideDeltsPriority: boolean;
  selectedHistoryEdit: boolean;
  logPastOpen: boolean;

  // Routine builder (#create)
  routineDraft: SimRoutineDraft;

  // Friends
  cheeredIds: string[];
  checkedIn: boolean;
  clubMessages: { author: string; text: string; gif?: string }[];
  joinedCrew: boolean;

  // Coaching
  videoSpeed: "0.25x" | "0.5x" | "1x";
  videoTime: string;
  videoPins: { at: string; note: string }[];
  rehabPain: number;
  rehabPhase: number;
  checkinSubmitted: boolean;

  // Awards & Seasons
  seasonClaimed: boolean;
  weekEarnedBack: boolean;

  // Labs
  labCameraReps: number;
  labBarSpeed: number;
  labVoiceLogged: boolean;
  labTempoOn: boolean;

  // Watch
  watchBrand: "wear" | "apple" | "garmin";
  watchScreen: "face" | "set" | "rest" | "hold" | "rate" | "alone" | "celebrate";

  // Desktop
  deskSearchOpen: boolean;

  // Feedback toast inside device
  toast: string | null;
}

export function freshSimState(device: SimDevice = "phone"): SimState {
  return {
    device,
    unit: "kg",
    theme: "dark",
    earnedTheme: "midnight",
    plateFinish: "classic",
    skin: "classic",
    cvd: false,
    moreContrast: false,
    textScale: "default",
    oneHand: "off",
    bigNumbers: false,
    leanMode: false,
    keepSimple: false,
    liteDemos: false,
    langName: "EN",

    screen: "today",
    subTab: "default",
    sheet: null,
    settingsSection: "all",
    settingsQuery: "",
    reminders: {},

    gymId: "ironworks",
    call: "push",
    feel: "great",
    minutes: 50,
    justOneLift: false,
    autoSupersets: true,
    warmupPartOn: false,
    cooldownPartOn: false,
    split: "adaptive",
    planIds: [...DEFAULT_PLAN_IDS],
    starredIds: ["bench-press", "overhead-press"],
    excludeOnSwap: false,
    weekDays: ["Mon 17:30", "Tue 17:30", "Thu 17:30", "Sat 10:00"],
    freshStartBanner: false,
    coachAssignedBanner: false,
    injuryShoulder: false,
    rehabMode: "none",
    cyclePhase: "off",
    pregnancyMode: "off",
    goalTargetKg: 110,
    doneToday: false,
    nextLockedDay: null,

    exIndex: 0,
    setIndex: 1,
    weightDelta: 0,
    repsDelta: 0,
    setType: "working",
    workoutPhase: "set",
    restLeft: 90,
    holdLeft: 60,
    holdRunning: false,
    heartRate: 128,
    hrRestAuto: false,
    effortRir: null,
    midAdjustedNote: null,
    voiceCoachOn: true,
    voiceAmy: true,
    musicPlaying: true,
    sonosConnected: false,
    breathingOpen: false,
    crateOpened: false,
    prMoment: false,

    pickedMuscle: "chest",
    bodyWeightKg: 81.4,
    bodyFatPct: 15.8,
    shapeLikeMe: true,
    plateauFixed: false,
    sideDeltsPriority: false,
    selectedHistoryEdit: false,
    logPastOpen: false,

    routineDraft: {
      name: "Upper Push & Pull",
      exercises: ["bench-press", "barbell-row", "incline-db-press"],
      supersetPair: true,
      warmupPart: true,
      cooldownPart: false,
      published: false,
    },

    cheeredIds: [],
    checkedIn: false,
    clubMessages: [
      { author: "Maya", text: "Platforms 1 & 2 are free at Ironworks right now!" },
      { author: "Devon", text: "In for Saturday's 10:00 heavy squat crew.", gif: "Barbell high-five GIF" },
    ],
    joinedCrew: false,

    videoSpeed: "0.5x",
    videoTime: "0:08",
    videoPins: [
      { at: "0:04", note: "Good 360° brace before breaking at the hips." },
      { at: "0:08", note: "Drive knees out over mid-foot coming out of the hole." },
    ],
    rehabPain: 2,
    rehabPhase: 2,
    checkinSubmitted: false,

    seasonClaimed: false,
    weekEarnedBack: false,

    labCameraReps: 6,
    labBarSpeed: 0.54,
    labVoiceLogged: false,
    labTempoOn: false,

    watchBrand: "wear",
    watchScreen: "set",

    deskSearchOpen: false,

    toast: null,
  };
}

export function cloneSimState(s: SimState): SimState {
  return structuredClone(s);
}
