import { achievements, achName, context, TIER_LABEL, TIER_XP, unlocked, type Tier } from "./achievements";
import { derive } from "./derive";
import { estimate } from "./e1rm";
import { EXERCISE_BY_ID } from "./exercises";
import { goalStreak } from "./game";
import { date, t } from "./i18n";
import { fromCm, lengthUnit } from "./measure";
import { TIMED } from "./progression";
import type { AppEvent, MeasureSite, Profile, SetEvent, Unit } from "./types";
import { fmtNum, fmtWeight } from "./units";

// Saves that say what they earned (delight pass, 2026-12-07; docs/decisions/delightful-extras.md): a workout logged
// after the fact or a finished one edited names the new best or badge it brought, and a tape measurement says which
// way it went since the last one. Worked out by comparing the event log before and after the save, never stored.

export interface SaveOutcome {
  /** The set that is now the lift's best estimated max, when the save raised one. */
  best: { exerciseId: string; weight: number; reps: number } | null;
  /** The badge tier the save reached, the biggest when there are several. */
  badge: { id: string; tier: Tier } | null;
}

type Best = { e1: number; set: SetEvent; sessions: Set<string> };

/** Each lift's heaviest set by estimated max, and the sessions it was trained in (the same sets derive.ts counts). */
function bestSets(events: readonly AppEvent[]): Map<string, Best> {
  const out = new Map<string, Best>();
  const seen = new Set<string>();
  for (const e of events) {
    if (e.type !== "set" || seen.has(e.id) || e.weight <= 0 || TIMED.has(e.exerciseId)) continue;
    seen.add(e.id);
    const e1 = estimate(e.weight, e.reps);
    const cur = out.get(e.exerciseId);
    if (!cur) out.set(e.exerciseId, { e1, set: e, sessions: new Set([e.sessionId]) });
    else {
      cur.sessions.add(e.sessionId);
      if (e1 > cur.e1) {
        cur.e1 = e1;
        cur.set = e;
      }
    }
  }
  return out;
}

/**
 * The new best a save made: a lift whose best estimated max went up, trained in at least two sessions (a lift's first
 * session isn't a best, as in derive.ts). The biggest gain wins. A save that lowers or removes a best is quiet (null).
 */
export function newBest(before: readonly AppEvent[], after: readonly AppEvent[]): SaveOutcome["best"] {
  const was = bestSets(before);
  let pick: SaveOutcome["best"] = null;
  let gain = 1;
  for (const [id, now] of bestSets(after)) {
    const prev = was.get(id);
    if (!prev || now.sessions.size < 2 || now.e1 <= prev.e1 + 0.01) continue;
    const g = now.e1 / prev.e1;
    if (g > gain) {
      gain = g;
      pick = { exerciseId: id, weight: now.set.weight, reps: now.set.reps };
    }
  }
  return pick;
}

/** The badge tier a save reached (the one worth the most XP), or null. */
export function newBadge(before: readonly AppEvent[], after: readonly AppEvent[], profile: Profile, now: number): SaveOutcome["badge"] {
  const list = (evs: readonly AppEvent[]) => {
    const stats = derive(evs, now);
    return achievements(context(evs, stats, profile, goalStreak(stats, profile, now).best));
  };
  const got = unlocked(list(before), list(after)).sort((a, b) => TIER_XP[b.tier] - TIER_XP[a.tier]);
  return got[0] ? { id: got[0].a.id, tier: got[0].tier } : null;
}

export function saveOutcome(before: readonly AppEvent[], after: readonly AppEvent[], profile: Profile, now: number): SaveOutcome {
  return { best: newBest(before, after), badge: newBadge(before, after, profile, now) };
}

/** "100 kg × 5" ("+10 kg × 8" for a weighted bodyweight move), rounded like every other weight (unitMath.ts). */
function setLine(b: NonNullable<SaveOutcome["best"]>, unit: Unit): string {
  const w = fmtWeight(b.weight, unit);
  return t("dlp.set", { weight: EXERCISE_BY_ID.get(b.exerciseId)?.load === "bodyweight" ? `+${w}` : w, reps: b.reps });
}

/** The toast after a save, or null when it earned nothing (the caller says its plain line, or nothing). */
export function saveToast(o: SaveOutcome, unit: Unit): string | null {
  const badge = o.badge ? `${achName(o.badge.id)} · ${TIER_LABEL[o.badge.tier]}` : "";
  if (o.best) {
    const set = setLine(o.best, unit);
    const name = EXERCISE_BY_ID.get(o.best.exerciseId)?.name ?? o.best.exerciseId;
    return o.badge ? t("dlp.saved.bestBadge", { set, name, badge }) : t("dlp.saved.best", { set, name });
  }
  return o.badge ? t("dlp.saved.badge", { badge }) : null;
}

export type MeasureChange = { kind: "first" } | { kind: "up" | "down" | "same"; by: number; since: number };

/** A new measurement against the site's last one, in the lifter's length unit to 0.1. */
export function measureChange(prev: { cm: number; at: number } | undefined, cm: number, unit: Unit): MeasureChange {
  if (!prev) return { kind: "first" };
  const by = Math.round(Math.abs(fromCm(cm - prev.cm, unit)) * 10) / 10;
  return { kind: by === 0 ? "same" : cm > prev.cm ? "up" : "down", by, since: prev.at };
}

/** "Waist 82 cm, down 1.5 cm since 12 Oct", or "Waist 82 cm saved" for the site's first. */
export function measureLine(site: MeasureSite, cm: number, change: MeasureChange, unit: Unit): string {
  const len = lengthUnit(unit);
  const vars = { site: t(`body.meas.site.${site}`), value: `${fmtNum(Math.round(fromCm(cm, unit) * 10) / 10)} ${len}` };
  if (change.kind === "first") return t("dlp.meas.first", vars);
  const on = date(change.since, { month: "short", day: "numeric" });
  if (change.kind === "same") return t("dlp.meas.same", { ...vars, date: on });
  return t(change.kind === "up" ? "dlp.meas.up" : "dlp.meas.down", { ...vars, by: `${fmtNum(change.by)} ${len}`, date: on });
}
