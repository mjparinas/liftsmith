import { TIER_LABEL, type Achievement, type Tier } from "./achievements";
import type { Pr, SessionSummary } from "./derive";
import { estimate } from "./e1rm";
import { exercise, EXERCISE_BY_ID } from "./exercises";
import type { Game } from "./game";
import { date, num, t } from "./i18n";
import { fmtTonnage, type AnniversaryLook } from "./moments";
import { kitName, type SeasonState } from "./seasons";
import type { CardData } from "./shareImage";
import { SITE_URL } from "./site";
import { MUSCLE_LABEL, type AppEvent, type Muscle, type SetEvent, type Unit } from "./types";
import { fmtNum, fromKg } from "./units";

// What goes on each share card (Melvin, 2026-11-11: "opportunities to share workouts and/or milestones").
// Pure, so it's tested in node. Privacy is decided here, never in the drawing code:
// - heart rate, body weight, body fat, cycle data, gyms and places never appear on any card;
// - weights (kg or lb) appear only while the lifter leaves "Show weights" on;
// - the name appears only when they turn "Show my name" on (off by default).

export type ShareKind = "workout" | "pr" | "badge" | "level" | "trend" | "recap" | "challenge" | "anniversary" | "stats" | "max" | "best";

export interface ShareOptions {
  /** Show weights lifted (kg or lb). On by default. */
  weights: boolean;
  /** The lifter's name, or null to leave it off (the default). */
  name: string | null;
}

export interface Shareable {
  /** Stable within a screen, e.g. "pr-bench". */
  id: string;
  kind: ShareKind;
  /** Short label for the picker chip ("Workout", "Bench press PR"). */
  label: string;
  /** The exercise whose 3D figure is the card's art, if any. */
  figure?: string;
  /** File name without extension. */
  file: string;
  card(o: ShareOptions): CardData;
}

export interface ShareContext {
  unit: Unit;
  game: Pick<Game, "level" | "streak">;
  accent?: string;
}

/** Hex values of the tier colours for the (always dark) card, matching the dark tokens in globals.css. */
export const TIER_HEX: Record<Tier, string> = { bronze: "#c98a55", silver: "#c3ccd8", gold: "#f2c14e", platinum: "#9be7ff" };

const footer = (g: ShareContext["game"]) =>
  g.streak.weeks > 0
    ? t("done.footer", { level: g.level.level, title: g.level.title, count: g.streak.weeks })
    : t("done.level", { level: g.level.level, title: g.level.title });
const day = (ms: number) => date(ms, { weekday: "long", month: "long", day: "numeric" });
const w = (kg: number, unit: Unit) => `${fmtNum(fromKg(kg, unit))} ${unit}`;
const clock = (s: number) => {
  const h = Math.floor(s / 3600),
    m = Math.floor((s % 3600) / 60);
  return h ? `${h}:${String(m).padStart(2, "0")}` : t("card.minutes", { count: m, n: fmtNum(m) });
};

/** The muscles a workout worked most (primary muscles, by how many of its exercises hit them). */
export function musclesWorked(exerciseIds: readonly string[], max = 4): Muscle[] {
  const n = new Map<Muscle, number>();
  for (const id of exerciseIds) for (const m of EXERCISE_BY_ID.get(id)?.primary ?? []) n.set(m, (n.get(m) ?? 0) + 1);
  return [...n.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, max)
    .map(([m]) => m);
}

/** The lift to draw: the first compound lift that has a demo, else the first exercise. */
export function figureFor(exerciseIds: readonly string[]): string | undefined {
  return exerciseIds.find((id) => EXERCISE_BY_ID.get(id)?.compound) ?? exerciseIds.find((id) => EXERCISE_BY_ID.has(id));
}

export const prLine = (p: Pick<Pr, "exerciseId" | "weight" | "reps">, o: ShareOptions, unit: Unit) =>
  o.weights
    ? t("card.prLine", { name: exercise(p.exerciseId).name, weight: w(p.weight, unit), reps: p.reps })
    : t("card.prLineNoWeight", { name: exercise(p.exerciseId).name });

export function workoutShare(
  s: SessionSummary,
  prs: readonly Pr[],
  badges: readonly { a: Achievement; tier: Tier }[],
  ctx: ShareContext,
): Shareable {
  return {
    id: `workout-${s.sessionId}`,
    kind: "workout",
    label: t("card.pick.workout"),
    figure: figureFor(s.exercises),
    file: `liftsmith-${new Date(s.start).toISOString().slice(0, 10)}`,
    card: (o) => ({
      kicker: day(s.start),
      headline: prs.length ? t("done.prsShare", { count: prs.length }) : t("done.title"),
      tiles: [
        [t("done.time"), clock(s.seconds)],
        [t("done.sets"), fmtNum(s.sets)],
        ...(o.weights ? ([[t("done.volume"), w(s.volume, ctx.unit)]] as [string, string][]) : []),
      ],
      chips: musclesWorked(s.exercises).map((m) => MUSCLE_LABEL[m]),
      lines: [
        ...prs.slice(0, 3).map((p) => `🏆 ${prLine(p, o, ctx.unit)}`),
        ...badges.slice(0, 2).map((b) => `${b.a.icon} ${b.a.name} · ${TIER_LABEL[b.tier]}`),
      ].slice(0, 3),
      footer: footer(ctx.game),
      accent: ctx.accent,
      name: o.name,
    }),
  };
}

/** A personal best. `previous` is the best before it on the same lift, when there was one. */
export function prShare(p: Pr, previous: Pr | null, ctx: ShareContext): Shareable {
  const ex = exercise(p.exerciseId);
  return {
    id: `pr-${p.exerciseId}-${p.at}`,
    kind: "pr",
    label: t("card.pick.pr", { name: ex.name }),
    figure: p.exerciseId,
    file: `liftsmith-pr-${p.exerciseId}`,
    card: (o) => {
      const gain = previous ? p.e1rm - previous.e1rm : 0;
      return {
        kicker: `${t("card.kicker.pr")} · ${date(p.at, { month: "long", day: "numeric" })}`,
        headline: ex.name,
        big: o.weights
          ? { value: `${w(p.weight, ctx.unit)} × ${p.reps}`, label: t("card.e1rm", { weight: w(p.e1rm, ctx.unit) }) }
          : { value: t("card.reps", { count: p.reps, n: fmtNum(p.reps) }), label: t("card.newBest") },
        tiles: o.weights && previous && gain > 0 ? [[t("card.up"), `+${w(gain, ctx.unit)}`]] : [],
        lines: [],
        footer: footer(ctx.game),
        accent: ctx.accent,
        name: o.name,
      };
    },
  };
}

/**
 * A lift's estimated one-rep max, from the exercise page and Progress (Melvin, 2026-11-27: "a subtle share button"
 * on each stat). The number is the one the screen shows (oneRm, built on estimate()), and the heaviest set rides
 * along as a tile when there is one. Without weights the card says how many workouts the lift has had instead.
 */
/** Forge Score on Progress: the overall 0–100 relative-strength number and its band. */
export function forgeScoreShare(overall: number, band: string, ctx: ShareContext): Shareable {
  return {
    id: "forge-score",
    kind: "stats",
    label: t("card.pick.forge"),
    file: "liftsmith-forge-score",
    card: (o) => ({
      kicker: t("card.kicker.forge"),
      headline: t("x.score"),
      big: { value: String(overall), label: band },
      tiles: [],
      lines: [],
      footer: footer(ctx.game),
      accent: ctx.accent,
      name: o.name,
    }),
  };
}

export function maxShare(
  m: { exerciseId: string; e1rm: number; sessions: number; basis?: { weight: number; reps: number; at: number } },
  heaviest: { weight: number } | null,
  ctx: ShareContext,
): Shareable {
  const ex = exercise(m.exerciseId);
  return {
    id: `max-${m.exerciseId}`,
    kind: "max",
    label: t("card.pick.max", { name: ex.name }),
    figure: m.exerciseId,
    file: `liftsmith-max-${m.exerciseId}`,
    card: (o) => ({
      kicker: m.basis ? `${t("card.kicker.max")} · ${date(m.basis.at, { month: "long", day: "numeric" })}` : t("card.kicker.max"),
      headline: ex.name,
      big: o.weights
        ? {
            value: w(m.e1rm, ctx.unit),
            label: m.basis ? t("card.max.basis", { weight: w(m.basis.weight, ctx.unit), reps: m.basis.reps }) : undefined,
          }
        : { value: t("card.shot.workouts", { count: m.sessions, n: fmtNum(m.sessions) }) },
      tiles: o.weights && heaviest && heaviest.weight > 0 ? [[t("card.best.top"), w(heaviest.weight, ctx.unit)]] : [],
      lines: [],
      footer: footer(ctx.game),
      accent: ctx.accent,
      name: o.name,
    }),
  };
}

/**
 * The heaviest weight lifted for at least `reps` reps (one row of the exercise page's bests; reps 1 is the
 * heaviest set of all). Without weights it says the rep count and that it's a best.
 */
export function repBestShare(exerciseId: string, b: { reps: number; weight: number; at: number }, ctx: ShareContext): Shareable {
  const ex = exercise(exerciseId);
  const label = b.reps <= 1 ? t("card.best.top") : t("card.best.reps", { count: b.reps, n: fmtNum(b.reps) });
  return {
    id: `best-${exerciseId}-${b.reps}`,
    kind: "best",
    label: `${t("card.pick.best", { name: ex.name })} · ${label}`,
    figure: exerciseId,
    file: `liftsmith-best-${exerciseId}-${b.reps}`,
    card: (o) => ({
      kicker: `${t("card.kicker.best")} · ${date(b.at, { month: "long", day: "numeric", year: "numeric" })}`,
      headline: ex.name,
      big: o.weights ? { value: w(b.weight, ctx.unit), label } : { value: t("card.reps", { count: b.reps, n: fmtNum(b.reps) }), label },
      tiles: [],
      lines: [],
      footer: footer(ctx.game),
      accent: ctx.accent,
      name: o.name,
    }),
  };
}

export function badgeShare(a: Achievement, tier: Tier, ctx: ShareContext): Shareable {
  return {
    id: `badge-${a.id}-${tier}`,
    kind: "badge",
    label: t("card.pick.badge", { name: a.name }),
    file: `liftsmith-badge-${a.id}`,
    card: (o) => ({
      kicker: t("card.kicker.badge"),
      headline: a.name,
      big: { value: TIER_LABEL[tier], label: a.detail },
      medal: { icon: a.icon, colour: TIER_HEX[tier] },
      tiles: [],
      lines: [],
      footer: footer(ctx.game),
      accent: ctx.accent,
      name: o.name,
    }),
  };
}

/** The season recap (seasons.ts): the tier reached, points, workouts, new bests and the best week. */
export function seasonShare(s: SeasonState, workouts: number, ctx: ShareContext): Shareable {
  const best = Math.max(0, ...s.weeks.map((w) => w.total));
  const prs = s.challenges.find((c) => c.id === "prs");
  return {
    id: `season-${s.def.id}`,
    kind: "recap",
    label: t("ssn.card.pick"),
    file: `liftsmith-season-${s.n}`,
    card: (o) => ({
      kicker: t("ssn.kicker", { n: s.n }),
      headline: kitName(s.kit.id),
      big: { value: t("ssn.tierN", { tier: s.tier }), label: t("ssn.points", { n: num(s.points) }) },
      medal: { icon: "🔥", colour: s.kit.cardHex },
      tiles: [
        [t("ssn.card.workouts"), fmtNum(workouts)],
        [t("ssn.card.prs"), fmtNum(prs?.have ?? 0)],
        [t("ssn.card.best"), num(best)],
      ],
      lines: s.prestige > 0 ? [t("ssn.prestige", { count: s.prestige })] : [],
      footer: footer(ctx.game),
      accent: ctx.accent,
      name: o.name,
    }),
  };
}

export function levelShare(g: Pick<Game, "level" | "streak" | "xp" | "badges">, workouts: number, ctx: ShareContext): Shareable {
  return {
    id: `level-${g.level.level}`,
    kind: "level",
    label: t("card.pick.level"),
    file: `liftsmith-level-${g.level.level}`,
    card: (o) => ({
      kicker: t("card.kicker.level"),
      headline: g.level.title,
      big: { value: t("progress.level", { level: g.level.level }), label: t("progress.xp", { xp: g.xp }) },
      medal: { icon: String(g.level.level), colour: "#a78bfa" },
      tiles: [
        [t("card.workouts"), fmtNum(workouts)],
        [t("card.streak"), fmtNum(g.streak.weeks)],
        [t("card.badges"), fmtNum(g.badges.earned)],
      ],
      lines: [],
      footer: footer(ctx.game),
      accent: ctx.accent,
      name: o.name,
    }),
  };
}

/** The anniversary of the first workout: years, day one against today, and the lift that grew most. */
export function anniversaryShare(a: AnniversaryLook, ctx: ShareContext): Shareable {
  const lift = a.lift;
  const ex = lift ? exercise(lift.exerciseId) : null;
  const set = (s: { weight: number; reps: number }) => `${w(s.weight, ctx.unit)} × ${s.reps}`;
  return {
    id: `anniversary-${a.years}`,
    kind: "anniversary",
    label: t("card.pick.anniv"),
    figure: lift?.exerciseId,
    file: `liftsmith-anniversary-${a.years}`,
    card: (o) => ({
      kicker: date(a.firstAt, { month: "long", day: "numeric", year: "numeric" }),
      headline: t("mom.years", { count: a.years }),
      big: lift && ex ? { value: `+${num(Math.round(lift.pct))}%`, label: t("card.annivLabel", { name: ex.name }) } : undefined,
      tiles: [
        [t("card.workouts"), fmtNum(a.today.workouts)],
        [t("mom.rowSets"), fmtNum(a.today.sets)],
        ...(o.weights ? ([[t("mom.rowLifted"), fmtTonnage(a.today.volume, ctx.unit)]] as [string, string][]) : []),
      ],
      lines: o.weights && lift && ex ? [`${ex.name} · ${set(lift.then)} → ${set(lift.best)}`] : [],
      footer: footer(ctx.game),
      accent: ctx.accent,
      name: o.name,
    }),
  };
}

/** A lift going up: estimated one-rep max from `from` to `to` over `weeks`. */
export function trendShare(tr: { exerciseId: string; pct: number; weeks: number; from: number; to: number }, ctx: ShareContext): Shareable {
  const ex = exercise(tr.exerciseId);
  return {
    id: `trend-${tr.exerciseId}`,
    kind: "trend",
    label: t("card.pick.trend", { name: ex.name }),
    figure: tr.exerciseId,
    file: `liftsmith-progress-${tr.exerciseId}`,
    card: (o) => ({
      kicker: t("card.kicker.trend", { count: tr.weeks, n: fmtNum(tr.weeks) }),
      headline: ex.name,
      big: { value: `+${fmtNum(Math.round(tr.pct))}%`, label: t("card.trendLabel") },
      tiles: o.weights
        ? [
            [t("card.before"), w(tr.from, ctx.unit)],
            [t("card.now"), w(tr.to, ctx.unit)],
          ]
        : [],
      lines: [],
      footer: footer(ctx.game),
      accent: ctx.accent,
      name: o.name,
    }),
  };
}

/**
 * A finished friend challenge (Friends gap list 3, item 5). Only the lifter's own place and total go on it, never a
 * friend's name or score: they didn't choose to share. `total` is the total already in words ("42 sets").
 */
export function challengeShare(
  ch: { id: string; name: string; days: number },
  r: { place: number; of: number; won: boolean; tie: boolean },
  total: string,
  ctx: ShareContext,
): Shareable {
  const medal = r.place === 1 ? TIER_HEX.gold : r.place === 2 ? TIER_HEX.silver : r.place === 3 ? TIER_HEX.bronze : "#a78bfa";
  const weeks = Math.round(ch.days / 7);
  return {
    id: `challenge-${ch.id}`,
    kind: "challenge",
    label: t("card.pick.challenge"),
    file: `liftsmith-challenge-${ch.id}`,
    card: (o) => ({
      kicker: t("card.kicker.challenge"),
      headline: ch.name,
      big: {
        value: r.won ? t(r.tie ? "card.challenge.tied" : "card.challenge.won") : t("card.challenge.place", { place: fmtNum(r.place) }),
        label: t("card.challenge.of", { n: fmtNum(r.of) }),
      },
      medal: { icon: String(r.place), colour: medal },
      tiles: [
        [t("card.challenge.total"), total],
        [t("card.challenge.length"), t("card.challenge.weeks", { count: weeks, n: fmtNum(weeks) })],
      ],
      lines: [],
      footer: footer(ctx.game),
      accent: ctx.accent,
      name: o.name,
    }),
  };
}

/** A set as a personal best, and the best before it on the same lift from the event log (for the rest screen's Share). */
export function prOfSet(events: readonly AppEvent[], set: SetEvent): { pr: Pr; previous: Pr | null } {
  const pr: Pr = { exerciseId: set.exerciseId, at: set.at, e1rm: estimate(set.weight, set.reps), weight: set.weight, reps: set.reps };
  let previous: Pr | null = null;
  for (const e of events) {
    if (e.type !== "set" || e.exerciseId !== set.exerciseId || e.id === set.id || e.at >= set.at || e.weight <= 0) continue;
    const e1rm = estimate(e.weight, e.reps);
    if (!previous || e1rm > previous.e1rm) previous = { exerciseId: e.exerciseId, at: e.at, e1rm, weight: e.weight, reps: e.reps };
  }
  return { pr, previous };
}

/** The best before this one on the same lift (by estimated one-rep max), or null for a first best. */
export function previousBest(all: readonly Pr[], p: Pr): Pr | null {
  let best: Pr | null = null;
  for (const x of all) if (x.exerciseId === p.exerciseId && x.at < p.at && (!best || x.e1rm > best.e1rm)) best = x;
  return best;
}

/**
 * Text sent with the image, for apps that take a caption: what it shows, then the site's address on its own line, so a post on X,
 * Reddit or a group chat carries a link people can tap (the card itself only names the site; 2026-11-12, traffic plan).
 */
export function shareText(c: CardData): string {
  return `${[c.headline, c.big?.value, c.footer].filter(Boolean).join(" · ")}\n${SITE_URL}/`;
}

/** A past workout and each personal best set in it, for the share sheet on Progress › History. */
export function sessionShares(s: SessionSummary, allPrs: readonly Pr[], ctx: ShareContext): Shareable[] {
  const end = s.start + s.seconds * 1000 + 60_000;
  const prs = allPrs.filter((p) => p.at >= s.start && p.at <= end);
  return [workoutShare(s, prs, [], ctx), ...prs.map((p) => prShare(p, previousBest(allPrs, p), ctx))];
}
