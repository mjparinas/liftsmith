import { muscleSets, weekStart, type BlockWeek } from "./block";
import { EXERCISE_BY_ID } from "./exercises";
import { weeklySets, type Plan, type PlanItem } from "./generator";
import { inSentence, list, t } from "./i18n";
import type { Readiness, Signal } from "./readiness";
import { recovery } from "./recovery";
import { groupRange, roundRest } from "./superset";
import { PRIORITY_VOLUME, restLabel } from "./training";
import { MUSCLE_LABEL, type AppEvent, type Muscle, type Profile } from "./types";

// Every recommendation says why (Melvin, 2026-11-09: "action-oriented recommendations, not stats
// for the sake of stats"). Each exercise in a plan gets one short line covering why it was picked,
// why that many sets, and why that weight and those reps. The day's call gets a sentence that names
// the signals behind it. Everything is rebuilt from the same data the generator and progression used,
// so it never disagrees with the plan. The words live in the catalogues (src/locales, keys why.*).

export interface ItemWhy {
  /** Why this exercise today, e.g. "Chest 96% recovered, 4 of 12 sets this week". */
  pick?: string;
  /** Why this many sets, when it isn't the usual count. */
  sets?: string;
  /** Why this weight and these reps (progression's note). */
  load: string;
  /** Why it's paired with the next or last exercise, for an automatic superset (`pairWhy`). */
  pair?: string;
  /** All of the above in one line, for the plan list and the workout screen. */
  short: string;
}

export interface WhyContext {
  week: BlockWeek;
  call: Plan["call"];
  rec: Record<Muscle, number>;
  done: Record<Muscle, number>;
  profile: Pick<Profile, "training">;
  /** Set when a fixed program or a saved routine chose the exercises. */
  chosen?: boolean;
}

export function whyContext(plan: Plan, events: readonly AppEvent[], profile: Profile, now: number): WhyContext {
  return {
    week: plan.week,
    call: plan.call,
    rec: recovery(events, now),
    done: weeklySets(events, weekStart(profile, now)),
    profile,
    chosen: !!plan.routineId || !!plan.program?.fixed,
  };
}

/** Lower-cases the first letter to continue a sentence, but leaves acronyms (HRV, VFC) alone. */
const lower = (s: string) => (/^\p{Lu}{2}/u.test(s) ? s : inSentence(s));

export function itemWhy(item: PlanItem, ctx: WhyContext, pair?: string): ItemWhy {
  const ex = EXERCISE_BY_ID.get(item.exerciseId);
  const training = ctx.profile.training;
  const prio = new Set(training?.priorities ?? []);
  let pick: string | undefined;
  if (!ctx.chosen && ex) {
    const m = item.focus;
    const goal = Math.round(muscleSets(ctx.week.setsPerMuscle, m) * (prio.has(m) ? PRIORITY_VOLUME : 1));
    const done = Math.round(ctx.done[m]);
    // Picked first because its area had gone without direct work (generator.ts `overdue`): that is the reason.
    pick = item.overdue
      ? t("why.pickDue", { muscle: MUSCLE_LABEL[m], days: item.overdue })
      : t(prio.has(m) ? "why.pickPriority" : "why.pick", { muscle: MUSCLE_LABEL[m], pct: Math.round(ctx.rec[m]), done, goal });
    if (training?.favourites?.includes(ex.id)) pick = t("why.favourite", { pick });
    // One lift off the usual list every few workouts, on purpose (generator.ts `changeUpDue`).
    else if (item.changeUp) pick = t("why.changeUp", { pick });
  }

  let sets: string | undefined;
  const own = training?.exercises?.[item.exerciseId]?.sets ?? training?.sets;
  if (ctx.week.deload) sets = t("why.deloadSets");
  else if (item.fresh) sets = t("fs.why.sets");
  else if (ctx.call === "recover") sets = t("why.easySets");
  else if (own !== undefined && !ctx.chosen) sets = t("why.ownSets", { count: own });

  const load = item.target.note || "";

  const short = [pick, sets, load && lower(load), pair && lower(pair)].filter(Boolean).join(" · ");
  return { pick, sets, load, pair, short: short.charAt(0).toUpperCase() + short.slice(1) };
}

/**
 * The row's line on Today when every planned exercise shares the same note on its target (a first workout's
 * "a cautious start" on every row): Today says that once above the list and each row keeps only what's its own
 * (UX audit, 2026-11-13).
 */
export function itemWhyWithoutLoad(w: ItemWhy): string {
  const short = [w.pick, w.sets, w.pair && lower(w.pair)].filter(Boolean).join(" · ");
  return short.charAt(0).toUpperCase() + short.slice(1);
}

/** The target note every item shares, or "" when there's one item or they differ. */
export function sharedLoadNote(whys: readonly ItemWhy[]): string {
  const first = whys[0]?.load;
  return whys.length > 1 && first && whys.every((w) => w.load === first) ? first : "";
}

const joinAnd = (xs: string[]) => list(xs);

/**
 * One sentence on why today is a push, steady or easy day, naming the strongest signals that point
 * that way. When the lifter overrode the call, it says what we'd suggested and why.
 *
 * `short` is for Today's readiness card, which already shows the call as its headline, the score in its ring
 * and the signals as a list: there the line says only what the call does to the plan, so nothing is said twice.
 */
export function callWhy(r: Readiness, chosen: Plan["call"], deload: boolean, short = false): string {
  const up = r.signals.filter((s) => s.points > 0);
  const down = r.signals.filter((s) => s.points < 0);
  const names = (xs: Signal[]) => joinAnd(xs.slice(0, 2).map((s) => lower(s.text)));
  const score = t("why.score", { score: r.score });
  if (chosen !== r.call) {
    const what = t(`why.what.${r.call}`);
    const because = r.call === "recover" ? down : r.call === "push" ? up : [];
    return because.length
      ? t("why.call.overrideBecause", { what, reasons: names(because), score })
      : t("why.call.override", { what, score });
  }
  if (deload) return t("why.call.deload", { score });
  if (short) return t(chosen === "push" ? "why.short.push" : chosen === "recover" ? "why.short.easy" : "why.short.planned");
  if (chosen === "push") return t("why.call.push", { reasons: up.length ? names(up) : t("why.call.fresh"), score });
  if (chosen === "recover") return t("why.call.easy", { reasons: down.length ? names(down) : t("why.call.needRecovery"), score });
  if (!r.signals.length || (up.length === 0 && down.length === 0)) return t("why.call.planned", { score });
  const mixed = up.length && down.length ? t("why.call.but", { up: names(up), down: names(down) }) : names(up.length ? up : down);
  return t("why.call.plannedBecause", { reasons: mixed, score });
}

/**
 * Why an exercise is in an automatic superset (autoSuperset.ts): its partner works other muscles, so each rests
 * during the other's set and the rest after a round is shorter. On the pair's first exercise only. Undefined for exercises on their own and for
 * supersets the lifter or a routine made (they keep their own rests).
 */
export function pairWhy(items: readonly PlanItem[], i: number): string | undefined {
  const item = items[i];
  if (!item?.group) return undefined;
  const [s, e] = groupRange(items, i);
  // Said once, on the first exercise of the pair; the second carries the superset's label.
  if (i !== s || !items.slice(s, e + 1).some((x) => x.soloRest !== undefined)) return undefined;
  const other = items.slice(s, e + 1).find((x) => x !== item);
  const ex = other && EXERCISE_BY_ID.get(other.exerciseId);
  if (!ex) return undefined;
  return t("why.pair", { other: ex.name, rest: restLabel(roundRest(items, i)) });
}

/** The line under the target on the workout screen: why that weight and reps, and the set count when the day changed it. */
export function workoutWhy(item: PlanItem, plan: Pick<Plan, "week" | "call" | "items">): string {
  const sets = plan.week.deload
    ? t("why.deloadSets")
    : item.fresh
      ? t("fs.why.sets")
      : plan.call === "recover"
        ? t("why.easySets")
        : undefined;
  // An automatic superset says why its rest is shorter.
  const pair = item.group && item.soloRest !== undefined ? t("why.pairRest", { rest: restLabel(item.restSec) }) : undefined;
  // "Machine taken": the stand-in says what it replaced and why it was picked.
  const taken = item.takenFrom ? t("why.taken", { name: EXERCISE_BY_ID.get(item.takenFrom)?.name ?? "" }) : undefined;
  return [taken, item.target.note, sets, pair].filter(Boolean).join(" · ");
}
