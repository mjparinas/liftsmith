import type { IconName } from "@/components/app/icons";
import type { Family } from "@/components/app/theme";
import type { MessageKey } from "@/locales/en";

import { achievements, achievementXp, context, nearest, tierNames, type Achievement, type Tier } from "./achievements";
import { weekOf, type Stats } from "./derive";
import { estimate, repsToBeat } from "./e1rm";
import { setsOfExercise } from "./eventIndex";
import { EXERCISE_BY_ID } from "./exercises";
import { num, t, translated } from "./i18n";
import { familySets, liftsWith, setCounts } from "./mastery";
import { gradedSet, TIMED } from "./progression";
import { hash, rng } from "./random";
import { seasonOwned } from "./seasons";
import type { AppEvent, Profile, SetEvent } from "./types";

// XP, levels, the training-week streak with freezes, weekly quests, leagues, crates and achievements.
// All derived from events and never stored, like Gradelings, so every device agrees.

export const XP = { set: 10, pr: 50, session: 40, fullSession: 30, crateDuplicate: 25, stretchDay: 30 } as const;
const DAY = 86400_000;
const WEEK = 7 * DAY;

// ---------- Levels: 50 of them on a gentle curve, with a title every few levels.

const TITLES: [number, string][] = [
  [1, "rookie"],
  [4, "regular"],
  [8, "grinder"],
  [12, "iron"],
  [16, "steel"],
  [21, "titan"],
  [26, "legend"],
  [31, "mythic"],
];
export const MAX_LEVEL = 50;
export const levelAt = (n: number) => (n <= 1 ? 0 : Math.round((50 * Math.pow(n - 1, 1.8)) / 10) * 10);
/** The level's title in the current language. */
export const titleOf = (n: number) => t(`lvl.${TITLES.filter(([at]) => n >= at).at(-1)![1]}` as MessageKey);
/** Kept for older callers: the first level of each title. */
export const LEVELS = TITLES.map(([n, id]) => ({
  at: levelAt(n),
  get title() {
    return t(`lvl.${id}` as MessageKey);
  },
}));

export function levelOf(xp: number) {
  let n = 1;
  while (n < MAX_LEVEL && xp >= levelAt(n + 1)) n++;
  const nextAt = n < MAX_LEVEL ? levelAt(n + 1) : null;
  const nextTitle = n < MAX_LEVEL ? titleOf(n + 1) : null;
  return {
    level: n,
    title: titleOf(n),
    into: xp - levelAt(n),
    span: nextAt === null ? 1 : nextAt - levelAt(n),
    /** The next level's name: a new title when one starts there, otherwise "Level n". */
    next: nextTitle === null ? null : nextTitle !== titleOf(n) ? nextTitle : t("progress.level", { level: n + 1 }),
  };
}

/** XP from sets, sessions, PRs and stretch days of 10+ minutes (the base every other bonus adds to). */
export function xpTotal(stats: Stats): number {
  return (
    stats.totalSets * XP.set +
    stats.prs.length * XP.pr +
    stats.sessions.length * XP.session +
    stats.sessions.filter((s) => s.sets >= 12).length * XP.fullSession +
    stats.stretchDays.length * XP.stretchDay
  );
}

export function sessionXp(stats: Stats, sessionId: string): number {
  const s = stats.sessions.find((x) => x.sessionId === sessionId);
  if (!s) return 0;
  return s.sets * XP.set + XP.session + s.prs * XP.pr + (s.sets >= 12 ? XP.fullSession : 0);
}

// ---------- Streak: weeks meeting the days-per-week goal, with freezes.

export const FREEZE_EVERY = 4;
export const MAX_FREEZES = 2;
/**
 * Earn the week back (Melvin, 2026-11-29): a missed week, with no freeze or stretch day to keep it, can be saved by
 * training one day more than the goal the week after. The saved week keeps the streak alive but never adds to it,
 * and a lifter can do it at most once every EARN_GAP weeks, so skipping every other week and doubling up can't hold a
 * streak. A goal of 7 days has no room for an extra day, so it can't be earned back.
 */
export const EARN_GAP = 4;

export interface Streak {
  /**
   * Weeks in a row meeting the goal. Frozen weeks, and weeks short of the goal with a stretch routine of 10 minutes
   * or more done on its own (derive.ts stretchDays), keep it alive but don't add to it.
   */
  weeks: number;
  /** Training days so far this week, and how many more meet the goal. */
  thisWeek: number;
  needed: number;
  /** Freezes held now (earned one per FREEZE_EVERY goal weeks, at most MAX_FREEZES). */
  freezes: number;
  /** Week starts of past weeks a freeze saved. */
  frozen: number[];
  /** Longest run ever. */
  best: number;
  /** Days left this week, today included. */
  daysLeft: number;
  /** The goal can no longer be met in the days left without training on back-to-back days. */
  atRisk: boolean;
  /** A freeze will be used if this week misses. */
  freezeReady: boolean;
  /** Week starts of past weeks earned back by an extra workout the week after (EARN_GAP). */
  earned: number[];
  /**
   * Last week missed and nothing kept it, but this week can still earn it back: `needed` then counts the goal plus one
   * extra day, and `weeks` is the streak waiting to be kept. When the extra day can no longer fit, the streak resets.
   */
  earnBack: boolean;
  /** This week's extra workout has earned last week back. */
  earnedNow: boolean;
  /** This week's goal is out of reach with no freeze, but next week could still earn it back with one extra workout. */
  earnNext: boolean;
}

function trainingDays(stats: Stats): Map<number, Set<string>> {
  const days = new Map<number, Set<string>>();
  for (const s of stats.sessions) {
    const w = weekOf(s.start);
    days.set(w, (days.get(w) ?? new Set()).add(new Date(s.start).toDateString()));
  }
  return days;
}

/** Weeks in a row meeting the days-per-week goal. The current week counts once met; a missed past week uses a freeze if one is held. */
export function goalStreak(stats: Stats, profile: Pick<Profile, "daysPerWeek">, now: number): Streak {
  const days = trainingDays(stats);
  const goal = Math.max(1, profile.daysPerWeek);
  const thisWeekStart = weekOf(now);
  const met = (w: number) => (days.get(w)?.size ?? 0) >= goal;
  // A stand-alone stretch of 10+ minutes keeps the streak but doesn't count toward the weekly goal (Melvin,
  // 2026-11-13 and the number audit, 2026-11-15), so a week short of the goal with one isn't a broken week.
  const stretched = new Set(stats.stretchDays.map(weekOf));
  const weeks = [...days.keys()].filter((w) => w < thisWeekStart).sort((a, b) => a - b);
  // Earning a week back takes the goal plus one day, so a 7-day goal can't.
  const earnable = goal < 7;
  let streak = 0;
  let run = 0;
  let freezes = 0;
  let best = 0;
  const frozen: number[] = [];
  const earned: number[] = [];
  // Weeks walked, and the walk index of the last week earned back (EARN_GAP counts weeks, not milliseconds, across DST).
  let idx = 0;
  let lastEarned = -Infinity;
  // Last week missed and only this week's extra workout can still keep the streak.
  let pending: number | null = null;
  if (weeks.length) {
    // Walk every week from the first workout to last week. weekOf(w + 8 days) steps across DST safely.
    for (let w = weeks[0]!; w < thisWeekStart; w = weekOf(w + WEEK + DAY), idx++) {
      const next = weekOf(w + WEEK + DAY);
      if (met(w)) {
        streak++;
        run++;
        if (run % FREEZE_EVERY === 0) freezes = Math.min(MAX_FREEZES, freezes + 1);
      } else if (streak > 0 && stretched.has(w)) {
        // Kept by a stretch day: no freeze spent, nothing added.
      } else if (streak > 0 && freezes > 0) {
        freezes--;
        frozen.push(w);
      } else if (streak > 0 && earnable && idx - lastEarned >= EARN_GAP && next === thisWeekStart) {
        // Missed last week: this week decides (below).
        pending = w;
      } else if (streak > 0 && earnable && idx - lastEarned >= EARN_GAP && (days.get(next)?.size ?? 0) >= goal + 1) {
        // Earned back by an extra workout the week after: kept, nothing added.
        earned.push(w);
        lastEarned = idx;
      } else {
        streak = 0;
        run = 0;
      }
      best = Math.max(best, streak);
    }
  }
  const thisWeek = days.get(thisWeekStart)?.size ?? 0;
  const today = new Date(now);
  today.setHours(0, 0, 0, 0);
  const trainedToday = stats.sessions.some((s) => new Date(s.start).toDateString() === today.toDateString());
  const daysLeft = 7 - Math.round((today.getTime() - thisWeekStart) / DAY);
  // Days still free to train: today only counts if not trained yet.
  const free = daysLeft - (trainedToday ? 1 : 0);
  let earnBack = false;
  let earnedNow = false;
  if (pending !== null) {
    if (thisWeek >= goal + 1) {
      earned.push(pending);
      lastEarned = idx - 1;
      earnedNow = true;
    } else if (free >= goal + 1 - thisWeek) earnBack = true;
    else {
      // The extra day no longer fits: the streak resets now rather than on the first day of next week.
      streak = 0;
      run = 0;
    }
  }
  // While earning last week back, this week has to reach the goal plus one before it counts.
  const target = earnBack ? goal + 1 : goal;
  const metNow = thisWeek >= target;
  const weeksNow = streak + (metNow ? 1 : 0);
  const needed = Math.max(0, target - thisWeek);
  const keptByStretch = stretched.has(thisWeekStart);
  const atRisk = needed > 0 && streak > 0 && free < needed && !keptByStretch;
  const freezeReady = needed > 0 && freezes > 0 && streak > 0 && !keptByStretch;
  // idx is this week's walk index: missing it, next week could earn it back if the last one earned is far enough behind.
  const earnNext = atRisk && !freezeReady && earnable && idx - lastEarned >= EARN_GAP;
  return {
    weeks: weeksNow,
    thisWeek,
    needed,
    freezes,
    frozen,
    best: Math.max(best, weeksNow),
    daysLeft,
    atRisk,
    freezeReady,
    earned,
    earnBack,
    earnedNow,
    earnNext,
  };
}

// ---------- Weekly quests: three a week, picked from the week (not from history) so every device agrees.

export interface Quest {
  id: string;
  title: string;
  icon: IconName;
  goal: number;
  have: number;
  xp: number;
  done: boolean;
}

const q = (id: string, n = 1) => t(`quest.${id}` as MessageKey, { count: n, n: num(n) });
type QuestCtx = { monday: number; end: number; index: SetIndex };
type QuestDef = {
  id: string;
  icon: IconName;
  xp: number;
  title(goal: number): string;
  goal(p: Profile): number;
  have(sets: SetEvent[], sessions: Session[], ctx: QuestCtx): number;
};
type Session = { id: string; at: number; sets: SetEvent[] };

const QUESTS: QuestDef[] = [
  // Train the goal number of days, never more, so nobody is pushed to train sore.
  {
    id: "days",
    icon: "calendar",
    xp: 150,
    title: (n) => q("days", n),
    goal: (p) => Math.max(1, p.daysPerWeek),
    have: (_s, ss) => new Set(ss.map((s) => new Date(s.at).toDateString())).size,
  },
  {
    id: "pr",
    icon: "trophy",
    xp: 120,
    title: () => q("pr"),
    goal: () => 1,
    have: (_s, _ss, { monday, end, index }) => firstNumFrom(index.prTimes, end) - firstNumFrom(index.prTimes, monday),
  },
  {
    id: "new-ex",
    icon: "compass",
    xp: 80,
    title: () => q("new-ex"),
    goal: () => 1,
    have: (sets, _ss, { monday, index }) => {
      const fresh = new Set<string>();
      for (const s of sets) if ((index.firstSeen.get(s.exerciseId) ?? Infinity) >= monday) fresh.add(s.exerciseId);
      return fresh.size;
    },
  },
  {
    id: "on-target",
    icon: "target",
    xp: 100,
    title: () => q("on-target"),
    goal: () => 1,
    have: (_s, ss) =>
      ss.filter((s) => s.sets.filter(gradedSet).length >= 6 && s.sets.every((x) => !gradedSet(x) || x.reps >= x.targetReps)).length,
  },
  {
    id: "sets",
    icon: "check",
    xp: 100,
    title: (n) => q("sets", n),
    goal: (p) => Math.max(1, p.daysPerWeek) * 14,
    have: (sets) => sets.length,
  },
  {
    id: "legs",
    icon: "bolt",
    xp: 80,
    title: () => q("legs"),
    goal: () => 1,
    have: (_s, ss) =>
      ss.filter((s) =>
        s.sets.some((x) => EXERCISE_BY_ID.get(x.exerciseId)?.primary.some((m) => m === "quads" || m === "hamstrings" || m === "glutes")),
      ).length,
  },
  {
    id: "muscles",
    icon: "heart",
    xp: 100,
    title: (n) => q("muscles", n),
    goal: (p) => Math.min(10, 4 + Math.max(1, p.daysPerWeek) * 2),
    have: (sets) => new Set(sets.flatMap((s) => EXERCISE_BY_ID.get(s.exerciseId)?.primary ?? [])).size,
  },
  {
    id: "reps",
    icon: "repeat",
    xp: 100,
    title: (n) => q("reps", n),
    goal: (p) => Math.max(1, p.daysPerWeek) * 120,
    have: (sets) => sets.reduce((t, s) => t + (TIMED.has(s.exerciseId) ? 0 : s.reps), 0),
  },
  {
    id: "rest",
    icon: "hourglass",
    xp: 60,
    title: (n) => q("rest", n),
    goal: (p) => Math.max(1, p.daysPerWeek) * 8,
    have: (sets) => sets.filter((s) => (s.restSec ?? 0) >= 60).length,
  },
];

// Every set in time order, plus each exercise's first-seen timestamp and every PR timestamp, worked out once per
// event list. The store replaces the list on every change and never edits it in place, so the list itself is the
// cache key. Leagues and quest XP read every week since the first workout, so avoiding per-week `before` slices
// keeps years of workouts O(N) instead of O(W * N).
type SetIndex = { sets: SetEvent[]; firstSeen: Map<string, number>; prTimes: number[] };
const SET_INDEX = new WeakMap<readonly AppEvent[], SetIndex>();
function setIndexOf(events: readonly AppEvent[]): SetIndex {
  const hit = SET_INDEX.get(events);
  if (hit) return hit;
  const seen = new Set<string>();
  const sets: SetEvent[] = [];
  for (const e of events)
    if (e.type === "set" && !seen.has(e.id)) {
      seen.add(e.id);
      sets.push(e);
    }
  sets.sort((a, b) => a.at - b.at);
  const firstSeen = new Map<string, number>();
  const byExSession = new Map<string, Map<string, { best: number; at: number }>>();
  for (const s of sets) {
    if (!firstSeen.has(s.exerciseId)) firstSeen.set(s.exerciseId, s.at);
    if (s.weight <= 0 || TIMED.has(s.exerciseId)) continue;
    const e = estimate(s.weight, s.reps);
    let sessMap = byExSession.get(s.exerciseId);
    if (!sessMap) byExSession.set(s.exerciseId, (sessMap = new Map()));
    const prev = sessMap.get(s.sessionId);
    if (!prev || e > prev.best) sessMap.set(s.sessionId, { best: e, at: s.at });
  }
  const prTimes: number[] = [];
  for (const sessMap of byExSession.values()) {
    // Only a later session beating a prior session's best counts as a PR (matching derive.ts and isPr).
    const ordered = [...sessMap.values()].sort((a, b) => a.at - b.at);
    let best: number | undefined;
    for (const s of ordered) {
      if (best !== undefined && s.best > best + 0.01) prTimes.push(s.at);
      if (best === undefined || s.best > best) best = s.best;
    }
  }
  prTimes.sort((a, b) => a - b);
  const res: SetIndex = { sets, firstSeen, prTimes };
  SET_INDEX.set(events, res);
  return res;
}

/** The index of the first number >= `at` in a sorted list. */
function firstNumFrom(sorted: readonly number[], at: number): number {
  let lo = 0;
  let hi = sorted.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (sorted[mid]! < at) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

/** The index of the first set at or after `at` in a list sorted by time. */
function firstFrom(sorted: readonly SetEvent[], at: number): number {
  let lo = 0;
  let hi = sorted.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (sorted[mid]!.at < at) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

function sessionsOf(sets: SetEvent[]): Session[] {
  const by = new Map<string, SetEvent[]>();
  for (const s of sets) {
    const list = by.get(s.sessionId);
    if (list) list.push(s);
    else by.set(s.sessionId, [s]);
  }
  return [...by].map(([id, list]) => ({ id, at: list[0]!.at, sets: list }));
}

type QuestProgress = { def: QuestDef; goal: number; have: number };
// Each week's quest progress, per event list and goal days (the only part of the profile a goal reads).
const PROGRESS = new WeakMap<readonly AppEvent[], Map<string, QuestProgress[]>>();

function questProgress(events: readonly AppEvent[], profile: Profile, monday: number): QuestProgress[] {
  let byWeek = PROGRESS.get(events);
  if (!byWeek) PROGRESS.set(events, (byWeek = new Map()));
  const key = `${monday}:${profile.daysPerWeek}`;
  const hit = byWeek.get(key);
  if (hit) return hit;
  const index = setIndexOf(events);
  const all = index.sets;
  const end = weekOf(monday + WEEK + DAY);
  const from = firstFrom(all, monday);
  const sets = all.slice(from, firstFrom(all, end));
  const sessions = sessionsOf(sets);
  const ctx: QuestCtx = { monday, end, index };
  const r = rng(hash(`quests:${new Date(monday).toDateString()}`));
  // "Train your days" is always one of the three; the other two rotate.
  const pool = QUESTS.slice(1);
  const picks = [QUESTS[0]!];
  while (picks.length < 3) {
    const q = pool.splice(Math.floor(r() * pool.length), 1)[0]!;
    picks.push(q);
  }
  const out = picks.map((def) => {
    const goal = def.goal(profile);
    return { def, goal, have: Math.min(goal, def.have(sets, sessions, ctx)) };
  });
  byWeek.set(key, out);
  return out;
}

/** The three quests for the week starting on `monday`, with progress. */
export function questsFor(events: readonly AppEvent[], profile: Profile, monday: number): Quest[] {
  // Titles are built here, not cached, so they follow a language change.
  return questProgress(events, profile, monday).map(({ def, goal, have }) => ({
    id: def.id,
    title: def.title(goal),
    icon: def.icon,
    goal,
    have,
    xp: def.xp,
    done: have >= goal,
  }));
}

/** XP from the week's finished quests. */
function weekQuestXp(events: readonly AppEvent[], profile: Profile, monday: number): number {
  let xp = 0;
  for (const p of questProgress(events, profile, monday)) if (p.have >= p.goal) xp += p.def.xp;
  return xp;
}

// ---------- Leagues: a tier for each week, earned by weekly XP against your own tier's bar.
// Honest by design: no made-up rivals. Leaderboards with friends come with accounts and sync.

export const LEAGUES = ["Bronze", "Silver", "Gold", "Sapphire", "Ruby", "Emerald", "Diamond"] as const;
export type League = (typeof LEAGUES)[number];
/** A league's name in the current language (`LEAGUES` stays the stable id). */
export const LEAGUE_LABEL: Record<League, string> = translated(LEAGUES, (l) => `league.${l.toLowerCase()}` as MessageKey);
/** Weekly XP needed to move up from each league, and below which you drop a league. */
export const promoteAt = (i: number) => 300 + 150 * i;
export const demoteBelow = (i: number) => (i === 0 ? 0 : 100 + 50 * i);

export interface LeagueState {
  league: League;
  index: number;
  /** XP earned this week (sets, sessions, PRs and quests). */
  weekXp: number;
  promoteAt: number | null;
  demoteBelow: number;
  /** League history, oldest first: [monday, index]. */
  history: [number, number][];
}

export function weekXp(events: readonly AppEvent[], stats: Stats, profile: Profile, monday: number): number {
  const end = weekOf(monday + WEEK + DAY);
  let xp = 0;
  for (const s of stats.sessions) {
    if (s.start < monday || s.start >= end) continue;
    xp += s.sets * XP.set + XP.session + s.prs * XP.pr + (s.sets >= 12 ? XP.fullSession : 0);
  }
  return xp + weekQuestXp(events, profile, monday);
}

export function league(events: readonly AppEvent[], stats: Stats, profile: Profile, now: number, streak?: Streak): LeagueState {
  const thisWeekStart = weekOf(now);
  const first = stats.sessions.length ? weekOf(Math.min(...stats.sessions.map((s) => s.start))) : thisWeekStart;
  const frozen = new Set(streak?.frozen ?? goalStreak(stats, profile, now).frozen);
  // Pre-bucket session XP by week start in one pass instead of scanning all sessions per week.
  const sessionXpByWeek = new Map<number, number>();
  for (const s of stats.sessions) {
    const w = weekOf(s.start);
    const sxp = s.sets * XP.set + XP.session + s.prs * XP.pr + (s.sets >= 12 ? XP.fullSession : 0);
    sessionXpByWeek.set(w, (sessionXpByWeek.get(w) ?? 0) + sxp);
  }
  let i = 0;
  const history: [number, number][] = [];
  for (let w = first; w < thisWeekStart; w = weekOf(w + WEEK + DAY)) {
    history.push([w, i]);
    const xp = (sessionXpByWeek.get(w) ?? 0) + weekQuestXp(events, profile, w);
    if (xp >= promoteAt(i) && i < LEAGUES.length - 1) i++;
    // A frozen week never drops you a league.
    else if (xp < demoteBelow(i) && !frozen.has(w)) i--;
  }
  history.push([thisWeekStart, i]);
  return {
    league: LEAGUES[i]!,
    index: i,
    weekXp: (sessionXpByWeek.get(thisWeekStart) ?? 0) + weekQuestXp(events, profile, thisWeekStart),
    promoteAt: i < LEAGUES.length - 1 ? promoteAt(i) : null,
    demoteBelow: demoteBelow(i),
    history,
  };
}

// ---------- Crates: one per finished workout, its prize picked from the session id so every device agrees.

export type Rarity = "common" | "rare" | "epic" | "legendary";
/**
 * What a locker item changes. Figure colours (the 3D figures), share card frames and profile titles came with lift
 * mastery (2026-11-27, mastery.ts); they never come from a crate, so every crate already opened still holds what it held.
 */
export type CosmeticKind = "accent" | "sound" | "plates" | "avatar" | "figure" | "frame" | "title";
/** The kinds a workout crate can hold. */
export const CRATE_KINDS: readonly CosmeticKind[] = ["accent", "sound", "plates"];
export interface Cosmetic {
  id: string;
  kind: CosmeticKind;
  name: string;
  rarity: Rarity;
  /**
   * Colour for accents, a sound id for timer sounds, a finish for plates, the avatar id for avatars, the hologram colour
   * for figures, the frame's colours for frames ("" for none), and the title's own id for titles.
   */
  value: string;
  /** From a training season (seasons.ts), never from a crate or a level. */
  season?: true;
}

const COSMETIC_ROWS: Omit<Cosmetic, "name">[] = [
  { id: "accent-blue", kind: "accent", rarity: "common", value: "#4c8dff" },
  { id: "accent-teal", kind: "accent", rarity: "common", value: "#2dd4bf" },
  { id: "accent-lime", kind: "accent", rarity: "common", value: "#a3e635" },
  { id: "accent-violet", kind: "accent", rarity: "rare", value: "#a78bfa" },
  { id: "accent-orange", kind: "accent", rarity: "rare", value: "#fb923c" },
  { id: "accent-pink", kind: "accent", rarity: "epic", value: "#f472b6" },
  { id: "accent-gold", kind: "accent", rarity: "legendary", value: "#f2c14e" },
  { id: "sound-classic", kind: "sound", rarity: "common", value: "classic" },
  { id: "sound-chime", kind: "sound", rarity: "common", value: "chime" },
  { id: "sound-arcade", kind: "sound", rarity: "rare", value: "arcade" },
  { id: "sound-gong", kind: "sound", rarity: "epic", value: "gong" },
  { id: "plates-classic", kind: "plates", rarity: "common", value: "classic" },
  { id: "plates-black", kind: "plates", rarity: "rare", value: "black" },
  { id: "plates-chrome", kind: "plates", rarity: "epic", value: "chrome" },
  { id: "plates-neon", kind: "plates", rarity: "legendary", value: "neon" },
  // Never in a crate: a badge brings it (BADGE_ITEMS).
  { id: "accent-pro", kind: "accent", rarity: "legendary", value: "#e879f9" },
  // Avatars for Friends (Melvin, 2026-11-11): four for everyone, the rest from levels and badges, never from a
  // crate, so every crate already opened still holds what it held.
  { id: "av-dumbbell", kind: "avatar", rarity: "common", value: "av-dumbbell" },
  { id: "av-bolt", kind: "avatar", rarity: "common", value: "av-bolt" },
  { id: "av-leaf", kind: "avatar", rarity: "common", value: "av-leaf" },
  { id: "av-moon", kind: "avatar", rarity: "common", value: "av-moon" },
  { id: "av-target", kind: "avatar", rarity: "common", value: "av-target" },
  { id: "av-heart", kind: "avatar", rarity: "rare", value: "av-heart" },
  { id: "av-stretch", kind: "avatar", rarity: "rare", value: "av-stretch" },
  { id: "av-mascot", kind: "avatar", rarity: "epic", value: "av-mascot" },
  { id: "av-trophy", kind: "avatar", rarity: "legendary", value: "av-trophy" },
  { id: "av-flame", kind: "avatar", rarity: "epic", value: "av-flame" },
  { id: "av-pro", kind: "avatar", rarity: "legendary", value: "av-pro" },
  // Training seasons (seasons.ts KITS, 2026-11-17): earned on a season's track or dropped by a new best during it.
  // Never in a crate, so every crate already opened still holds what it held.
  { id: "av-ember", kind: "avatar", rarity: "rare", value: "av-ember", season: true },
  { id: "accent-ember", kind: "accent", rarity: "epic", value: "#ff6a3d", season: true },
  { id: "plates-ember", kind: "plates", rarity: "legendary", value: "ember", season: true },
  { id: "av-ember-pro", kind: "avatar", rarity: "epic", value: "av-ember-pro", season: true },
  { id: "accent-ember-pro", kind: "accent", rarity: "legendary", value: "#ffb02e", season: true },
  // Seasons 2 to 6 (2027, seasons.ts KITS): the same five items each, in each kit's own look.
  { id: "av-tempest", kind: "avatar", rarity: "rare", value: "av-tempest", season: true },
  { id: "accent-tempest", kind: "accent", rarity: "epic", value: "#7c83ff", season: true },
  { id: "plates-tempest", kind: "plates", rarity: "legendary", value: "tempest", season: true },
  { id: "av-tempest-pro", kind: "avatar", rarity: "epic", value: "av-tempest-pro", season: true },
  { id: "accent-tempest-pro", kind: "accent", rarity: "legendary", value: "#d3dae6", season: true },
  { id: "av-bloom", kind: "avatar", rarity: "rare", value: "av-bloom", season: true },
  { id: "accent-bloom", kind: "accent", rarity: "epic", value: "#ff7ae0", season: true },
  { id: "plates-bloom", kind: "plates", rarity: "legendary", value: "bloom", season: true },
  { id: "av-bloom-pro", kind: "avatar", rarity: "epic", value: "av-bloom-pro", season: true },
  { id: "accent-bloom-pro", kind: "accent", rarity: "legendary", value: "#5be37a", season: true },
  { id: "av-solstice", kind: "avatar", rarity: "rare", value: "av-solstice", season: true },
  { id: "accent-solstice", kind: "accent", rarity: "epic", value: "#ffe95c", season: true },
  { id: "plates-solstice", kind: "plates", rarity: "legendary", value: "solstice", season: true },
  { id: "av-solstice-pro", kind: "avatar", rarity: "epic", value: "av-solstice-pro", season: true },
  { id: "accent-solstice-pro", kind: "accent", rarity: "legendary", value: "#ff5f7e", season: true },
  { id: "av-maple", kind: "avatar", rarity: "rare", value: "av-maple", season: true },
  { id: "accent-maple", kind: "accent", rarity: "epic", value: "#ff4d4d", season: true },
  { id: "plates-maple", kind: "plates", rarity: "legendary", value: "maple", season: true },
  { id: "av-maple-pro", kind: "avatar", rarity: "epic", value: "av-maple-pro", season: true },
  { id: "accent-maple-pro", kind: "accent", rarity: "legendary", value: "#e0915c", season: true },
  { id: "av-obsidian", kind: "avatar", rarity: "rare", value: "av-obsidian", season: true },
  { id: "accent-obsidian", kind: "accent", rarity: "epic", value: "#9d6bff", season: true },
  { id: "plates-obsidian", kind: "plates", rarity: "legendary", value: "obsidian", season: true },
  { id: "av-obsidian-pro", kind: "avatar", rarity: "epic", value: "av-obsidian-pro", season: true },
  { id: "accent-obsidian-pro", kind: "accent", rarity: "legendary", value: "#a8f0ff", season: true },
  // Lift mastery (2026-11-27, mastery.ts): figure colours from stars and sets per muscle family, frames and titles from
  // badges and stars (BADGE_ITEMS, MASTERY_ITEMS). The figure's own colour, no frame and no title are everyone's.
  { id: "fig-holo", kind: "figure", rarity: "common", value: "#5cc8ff" },
  { id: "fig-cobalt", kind: "figure", rarity: "rare", value: "#7d97ff" },
  { id: "fig-aqua", kind: "figure", rarity: "rare", value: "#3ee6c4" },
  { id: "fig-violet", kind: "figure", rarity: "rare", value: "#b794ff" },
  { id: "fig-rose", kind: "figure", rarity: "rare", value: "#ff8fd1" },
  { id: "fig-mint", kind: "figure", rarity: "epic", value: "#7cf2a2" },
  { id: "fig-gold", kind: "figure", rarity: "epic", value: "#ffd166" },
  { id: "fig-platinum", kind: "figure", rarity: "legendary", value: "#eef3f8" },
  { id: "frame-none", kind: "frame", rarity: "common", value: "" },
  { id: "frame-iron", kind: "frame", rarity: "common", value: "#6b7686,#c3ccd8" },
  { id: "frame-silver", kind: "frame", rarity: "rare", value: "#9aa6b6,#f4f7fb" },
  { id: "frame-chrome", kind: "frame", rarity: "rare", value: "#5cc8ff,#f4f7fb,#7d97ff" },
  { id: "frame-gold", kind: "frame", rarity: "epic", value: "#c98a1b,#ffe08a" },
  { id: "frame-ember", kind: "frame", rarity: "epic", value: "#ff5b3a,#ffb02e" },
  { id: "frame-platinum", kind: "frame", rarity: "legendary", value: "#a78bfa,#eef3f8,#5cc8ff" },
  { id: "title-none", kind: "title", rarity: "common", value: "" },
  { id: "title-early", kind: "title", rarity: "common", value: "title-early" },
  { id: "title-regular", kind: "title", rarity: "common", value: "title-regular" },
  { id: "title-weekend", kind: "title", rarity: "rare", value: "title-weekend" },
  { id: "title-comeback", kind: "title", rarity: "rare", value: "title-comeback" },
  { id: "title-explorer", kind: "title", rarity: "rare", value: "title-explorer" },
  { id: "title-devotee", kind: "title", rarity: "rare", value: "title-devotee" },
  { id: "title-centurion", kind: "title", rarity: "epic", value: "title-centurion" },
  { id: "title-streak", kind: "title", rarity: "epic", value: "title-streak" },
  { id: "title-records", kind: "title", rarity: "epic", value: "title-records" },
  { id: "title-specialist", kind: "title", rarity: "epic", value: "title-specialist" },
  { id: "title-master", kind: "title", rarity: "legendary", value: "title-master" },
];
/** Cosmetics with their names in the current language (getters, so a language change shows at once). */
export const COSMETICS: Cosmetic[] = COSMETIC_ROWS.map((c) => ({
  ...c,
  get name() {
    return t(`cos.${c.id}` as MessageKey);
  },
}));
export const STARTER = [
  "accent-blue",
  "sound-classic",
  "plates-classic",
  "av-dumbbell",
  "av-bolt",
  "av-leaf",
  "av-moon",
  "fig-holo",
  "frame-none",
  "title-none",
];

/**
 * Locker items a badge brings instead of a crate (Melvin, 2026-11-11: Pro "should unlock some kind of badge or
 * achievement or reward"). Kept out of the crate pool, so every crate already opened still holds what it held.
 */
export const BADGE_ITEMS: readonly { id: string; badge: string; tier: Tier }[] = [
  { id: "accent-pro", badge: "pro", tier: "silver" },
  { id: "av-pro", badge: "pro", tier: "silver" },
  { id: "av-flame", badge: "goal-streak", tier: "silver" },
  // Share card frames from personal bests and the plate clubs, and profile titles from badges (lift mastery, 2026-11-27).
  { id: "frame-iron", badge: "bench-plates", tier: "bronze" },
  { id: "frame-silver", badge: "prs", tier: "silver" },
  { id: "frame-chrome", badge: "squat-plates", tier: "silver" },
  { id: "frame-gold", badge: "prs", tier: "gold" },
  { id: "frame-ember", badge: "dead-plates", tier: "gold" },
  { id: "frame-platinum", badge: "prs", tier: "platinum" },
  { id: "title-early", badge: "early", tier: "bronze" },
  { id: "title-regular", badge: "workouts", tier: "silver" },
  { id: "title-weekend", badge: "weekend", tier: "silver" },
  { id: "title-comeback", badge: "comeback", tier: "bronze" },
  { id: "title-explorer", badge: "exercises", tier: "silver" },
  { id: "title-centurion", badge: "workouts", tier: "gold" },
  { id: "title-streak", badge: "goal-streak", tier: "gold" },
  { id: "title-records", badge: "prs", tier: "gold" },
];
export const badgeForItem = (id: string) => BADGE_ITEMS.find((b) => b.id === id) ?? null;
/** What crates can hold: everything but the starter set and the badge items. */
const cratePool = () =>
  COSMETICS.filter((c) => CRATE_KINDS.includes(c.kind) && !c.season && !STARTER.includes(c.id) && !badgeForItem(c.id));

/** How a mastery item is earned: stars on some number of lifts, or sets for one muscle family. */
export type MasteryRule = { stars: number; lifts: number } | { family: Family; sets: number };
/** Locker items lift mastery brings (mastery.ts), never from a crate. */
export const MASTERY_ITEMS: readonly { id: string; rule: MasteryRule }[] = [
  { id: "fig-cobalt", rule: { family: "push", sets: 500 } },
  { id: "fig-aqua", rule: { family: "pull", sets: 500 } },
  { id: "fig-violet", rule: { family: "legs", sets: 500 } },
  { id: "fig-rose", rule: { family: "core", sets: 300 } },
  { id: "fig-mint", rule: { stars: 2, lifts: 3 } },
  { id: "fig-gold", rule: { stars: 3, lifts: 1 } },
  { id: "fig-platinum", rule: { stars: 4, lifts: 1 } },
  // Titles that name the lifter's lift ("Squat devotee"): one per lift with that many stars (titles.ts LIFT_TITLES).
  { id: "title-devotee", rule: { stars: 2, lifts: 1 } },
  { id: "title-specialist", rule: { stars: 3, lifts: 1 } },
  { id: "title-master", rule: { stars: 4, lifts: 1 } },
];
export const masteryRuleFor = (id: string): MasteryRule | null => MASTERY_ITEMS.find((m) => m.id === id)?.rule ?? null;
/** Mastery items these set counts have earned. */
export function masteryItems(counts: ReadonlyMap<string, number>): string[] {
  const fam = familySets(counts);
  return MASTERY_ITEMS.filter(({ rule }) =>
    "family" in rule ? fam[rule.family] >= rule.sets : liftsWith(counts, rule.stars) >= rule.lifts,
  ).map((m) => m.id);
}
/** How far along a mastery rule is: [have, need]. */
export function masteryProgress(rule: MasteryRule, counts: ReadonlyMap<string, number>): [number, number] {
  return "family" in rule
    ? [Math.min(familySets(counts)[rule.family], rule.sets), rule.sets]
    : [Math.min(liftsWith(counts, rule.stars), rule.lifts), rule.lifts];
}
/** Badge items the lifter's achievements have earned. */
export function badgeItems(list: readonly Achievement[]): string[] {
  const level = new Map(list.map((a) => [a.id, a.level]));
  return BADGE_ITEMS.filter((b) => (level.get(b.badge) ?? 0) >= tierNames(b.badge).indexOf(b.tier) + 1).map((b) => b.id);
}
const RARITY_WEIGHT: Record<Rarity, number> = { common: 60, rare: 28, epic: 10, legendary: 2 };
export const RARITY_LABEL: Record<Rarity, string> = translated(["common", "rare", "epic", "legendary"], (k) => `rarity.${k}`);

/** The chance one crate holds this item (0 for a starter or badge item). */
export function rarityOdds(id: string): number {
  const pool = cratePool();
  const item = pool.find((c) => c.id === id);
  return item ? RARITY_WEIGHT[item.rarity] / pool.reduce((t, c) => t + RARITY_WEIGHT[c.rarity], 0) : 0;
}

export function crateFor(sessionId: string): Cosmetic {
  const r = rng(hash(`crate:${sessionId}`))();
  const pool = cratePool();
  const total = pool.reduce((t, c) => t + RARITY_WEIGHT[c.rarity], 0);
  let x = r * total;
  for (const c of pool) {
    x -= RARITY_WEIGHT[c.rarity];
    if (x < 0) return c;
  }
  return pool[pool.length - 1]!;
}

/** Crates from every finished workout, oldest first; a repeat prize turns into bonus XP. */
export function crates(stats: Stats): { sessionId: string; item: Cosmetic; duplicate: boolean }[] {
  const owned = new Set(STARTER);
  return [...stats.sessions].reverse().map((s) => {
    const item = crateFor(s.sessionId);
    const duplicate = owned.has(item.id);
    owned.add(item.id);
    return { sessionId: s.sessionId, item, duplicate };
  });
}

/** What the starter set and workout crates alone give (level rewards come on top, in game()). */
export function owned(stats: Stats): Set<string> {
  return new Set([...STARTER, ...crates(stats).map((c) => c.item.id)]);
}

// ---------- Level rewards (Melvin, 2026-11-11): a set item at some levels and a bonus crate with each new title,
// so every rare item has a sure path. Derived from the level, never stored, like crates.

/** The set item each reward level gives; if a crate brought it first, it turns into bonus XP like any repeat. */
export const LEVEL_ITEMS: readonly { level: number; id: string }[] = [
  { level: 5, id: "accent-violet" },
  { level: 10, id: "plates-chrome" },
  { level: 18, id: "sound-gong" },
  { level: 25, id: "accent-gold" },
  { level: 40, id: "plates-neon" },
  // Avatars, on levels of their own so no reward changes for anyone.
  { level: 3, id: "av-target" },
  { level: 8, id: "av-heart" },
  { level: 14, id: "av-stretch" },
  { level: 22, id: "av-mascot" },
  { level: 30, id: "av-trophy" },
];
/** Levels that start a new title, each with a bonus crate. */
export const TITLE_LEVELS: readonly number[] = TITLES.map(([n]) => n).filter((n) => n > 1);

export interface LevelReward {
  level: number;
  /** "item": the set item for that level; "crate": the bonus crate for a new title. */
  source: "item" | "crate";
  item: Cosmetic;
  /** Stable key, so the Done screen can tell which rewards are new. */
  key: string;
}

const COSMETIC_BY_ID = new Map(COSMETICS.map((c) => [c.id, c]));

/** Every reward up to and including this level, lowest level first (a set item before a bonus crate). */
export function levelRewards(level: number): LevelReward[] {
  const list: LevelReward[] = [];
  for (const r of LEVEL_ITEMS) {
    const item = COSMETIC_BY_ID.get(r.id);
    if (item && r.level <= level) list.push({ level: r.level, source: "item", item, key: `item:${r.level}` });
  }
  for (const n of TITLE_LEVELS) if (n <= level) list.push({ level: n, source: "crate", item: crateFor(`title:${n}`), key: `crate:${n}` });
  return list.sort((a, b) => a.level - b.level || (a.source === "item" ? -1 : 1));
}

/** The level a set item comes with, if any (for the Locker's hint). */
export const levelForItem = (id: string): number | null => LEVEL_ITEMS.find((r) => r.id === id)?.level ?? null;

/** The next reward after this level, or null at the top. */
export function nextReward(level: number): LevelReward | null {
  return levelRewards(MAX_LEVEL).find((r) => r.level > level) ?? null;
}

/** Repeats among everything won (workout crates and level rewards): each is worth bonus XP. Order doesn't matter. */
const repeats = (ids: readonly string[]) => ids.length - new Set(ids).size;

// ---------- PR moments during a workout

/** Best estimated one-rep max for an exercise before a set, from earlier sets (any session). */
export function bestBefore(events: readonly AppEvent[], exerciseId: string, at: number, excludeId?: string): number | null {
  let b: number | null = null;
  for (const e of setsOfExercise(events, exerciseId)) {
    if (e.id === excludeId || e.at > at || e.weight <= 0) continue;
    const v = estimate(e.weight, e.reps);
    if (b === null || v > b) b = v;
  }
  return b;
}

/** Is this set a new best? Needs history for the exercise, so a first-ever session isn't a parade of PRs. */
export function isPr(events: readonly AppEvent[], set: SetEvent): boolean {
  if (set.weight <= 0 || TIMED.has(set.exerciseId)) return false;
  const prevSessions = setsOfExercise(events, set.exerciseId).some((e) => e.sessionId !== set.sessionId && e.at < set.at);
  if (!prevSessions) return false;
  const b = bestBefore(events, set.exerciseId, set.at, set.id);
  return b !== null && estimate(set.weight, set.reps) > b + 0.01;
}

/** Reps at this weight that would beat the best, for an "almost there" hint; null without history. */
export function repsForPr(events: readonly AppEvent[], exerciseId: string, weightKg: number, now: number): number | null {
  if (weightKg <= 0 || TIMED.has(exerciseId)) return null;
  const b = bestBefore(events, exerciseId, now);
  if (b === null) return null;
  // The same rule isPr uses (estimate beats the best by more than 0.01 kg), so the hint and the flash agree.
  return repsToBeat(b, weightKg);
}

// ---------- Everything at once

export interface Game {
  xp: number;
  level: ReturnType<typeof levelOf>;
  streak: Streak;
  quests: Quest[];
  league: LeagueState;
  achievements: Achievement[];
  /** Badges (tiers) earned and the total on offer. */
  badges: { earned: number; total: number };
  /** Closest goals, for "almost there" cards. */
  nearest: Achievement[];
  /** Starter items, workout crates, level rewards and badge items. */
  owned: Set<string>;
  /** Level rewards earned so far. */
  rewards: LevelReward[];
  next: LevelReward | null;
  /** Sets logged per exercise, for lift mastery (mastery.ts). */
  mastery: ReadonlyMap<string, number>;
}

export function questXp(events: readonly AppEvent[], stats: Stats, profile: Profile, now: number): number {
  if (!stats.sessions.length) return 0;
  const first = weekOf(Math.min(...stats.sessions.map((s) => s.start)));
  let xp = 0;
  for (let w = first; w <= weekOf(now); w = weekOf(w + WEEK + DAY)) xp += weekQuestXp(events, profile, w);
  return xp;
}

export function game(events: readonly AppEvent[], stats: Stats, profile: Profile, now: number): Game {
  const counts = setCounts(events);
  const streak = goalStreak(stats, profile, now);
  const list = achievements(context(events, stats, profile, streak.best));
  const base = xpTotal(stats) + questXp(events, stats, profile, now) + achievementXp(list);
  const won = crates(stats).map((c) => c.item.id);
  // Repeats give XP, and rewards come with levels, so a repeat reward can lift the level and bring the next one.
  // Each pass only adds rewards, so this settles within a few passes.
  let xp = base + repeats(won) * XP.crateDuplicate;
  let rewards = levelRewards(levelOf(xp).level);
  for (let pass = 0; pass < MAX_LEVEL; pass++) {
    const next = base + repeats([...won, ...rewards.map((r) => r.item.id)]) * XP.crateDuplicate;
    if (next === xp) break;
    xp = next;
    rewards = levelRewards(levelOf(xp).level);
  }
  const level = levelOf(xp);
  const total = list.reduce((n, a) => n + a.levels, 0);
  return {
    xp,
    level,
    streak,
    quests: questsFor(events, profile, weekOf(now)),
    league: league(events, stats, profile, now, streak),
    achievements: list,
    badges: { earned: list.reduce((n, a) => n + a.level, 0), total },
    nearest: nearest(list),
    owned: new Set([
      ...STARTER,
      ...won,
      ...rewards.map((r) => r.item.id),
      ...badgeItems(list),
      ...seasonOwned(events, stats, profile, now).items,
      ...masteryItems(counts),
    ]),
    mastery: counts,
    rewards,
    next: nextReward(level.level),
  };
}

// ---------- Older API, kept for callers and share links

export interface Trophy {
  id: string;
  name: string;
  detail: string;
  tier: "bronze" | "silver" | "gold";
  earned: boolean;
}

/** Achievements as the older trophy shape (one entry per achievement). */
export function trophies(events: readonly AppEvent[], stats: Stats, profile: Profile): Trophy[] {
  const best = goalStreak(stats, profile, Date.now()).best;
  return achievements(context(events, stats, profile, best))
    .filter((a) => !a.hidden)
    .map((a) => ({
      id: a.id,
      name: a.name,
      detail: a.detail,
      tier: a.tier === "platinum" || a.tier === "gold" ? "gold" : a.tier === "silver" ? "silver" : "bronze",
      earned: a.level > 0,
    }));
}

export function exerciseName(id: string): string {
  return EXERCISE_BY_ID.get(id)?.name ?? id;
}
