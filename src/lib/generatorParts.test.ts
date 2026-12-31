import { describe, expect, it } from "vitest";

import { DAY, makeProfile, makeSet, makeSets, makeTestGym, NOW } from "@/test/factories";

import { muscleSets } from "./block";
import { EXERCISE_BY_ID, LADDER_ONLY } from "./exercises";
import {
  addLeftoverSets,
  applyCall,
  BODYWEIGHT_CLASSICS,
  BODYWEIGHT_SHARE,
  changeUpDue,
  CHEST_FLAT,
  CHEST_INCLINE,
  COVER_GROUPS,
  directGap,
  drawWeight,
  DUE_DAYS,
  GAP_CAP,
  generate,
  lastDirect,
  light,
  LOADED_TWINS,
  orderRank,
  otherChestAngle,
  overdue,
  planSeconds,
  preferLoaded,
  rankMuscles,
  recentFor,
  REST_HOURS,
  setSeconds,
  stocked,
  trimToFit,
  weeklySets,
  type PlanItem,
} from "./generator";
import { t } from "./i18n";
import { popularity } from "./pickWeights";
import { recovery } from "./recovery";
import { MUSCLE_LABEL, MUSCLES, type AppEvent, type Exercise, type Muscle, type WarmupEvent } from "./types";
import { itemWhy, whyContext } from "./why";

// The parts of the daily plan that ride on its seeded draw (mutation run round 4, 2026-11-13). Each one is
// now a plain function, so the weights, the muscle ranking, the extra sets and the trim are tested with
// fixed numbers instead of by counting what a random draw happened to pick over many days.

const gym = makeTestGym();
const ex = (id: string): Exercise => {
  const e = EXERCISE_BY_ID.get(id);
  if (!e) throw new Error(`no exercise ${id}`);
  return e;
};
const item = (exerciseId: string, over: Partial<PlanItem> = {}): PlanItem => ({
  exerciseId,
  sets: 3,
  restSec: 90,
  focus: ex(exerciseId).primary[0]!,
  target: { weight: 60, reps: 8, rir: 2, note: "" },
  ...over,
});
const all = (n: number) => Object.fromEntries(MUSCLES.map((m) => [m, n])) as Record<Muscle, number>;
const zero = () => 0;

describe("drawWeight", () => {
  it("leans to barbell compounds, then other compounds, in round one only", () => {
    expect(drawWeight(ex("bench-press"), true, gym, 1)).toBe(4);
    expect(drawWeight(ex("db-bench-press"), true, gym, 1)).toBe(3);
    expect(drawWeight(ex("barbell-curl"), true, gym, 1)).toBe(1); // a barbell, but not a compound
    expect(drawWeight(ex("bench-press"), false, gym, 1)).toBe(1);
  });

  it("prefers weighted lifts to bodyweight ones in a gym with weights: dumbbells, a barbell, or more than four kinds of equipment", () => {
    const small: typeof gym = { ...gym, equipment: ["bench", "pullupBar", "bands", "box"] };
    const five: typeof gym = { ...gym, equipment: ["bench", "pullupBar", "bands", "box", "rings"] };
    expect(stocked(small)).toBe(false);
    expect(stocked(five)).toBe(true);
    expect(stocked({ equipment: ["dumbbells"] })).toBe(true);
    expect(stocked({ equipment: ["barbell"] })).toBe(true);
    expect(stocked({ equipment: [] })).toBe(false);
    // A dumbbells-only gym: push-ups no longer draw level with the dumbbell bench press.
    expect(drawWeight(ex("push-up"), true, makeTestGym("dumbbells"), 1)).toBeCloseTo(3 * BODYWEIGHT_SHARE);
    expect(BODYWEIGHT_SHARE).toBe(0.2);
    expect(drawWeight(ex("plank"), false, gym, 1)).toBe(0.2);
    expect(drawWeight(ex("plank"), false, five, 1)).toBe(0.2);
    expect(drawWeight(ex("plank"), false, small, 1)).toBe(1);
    expect(drawWeight(ex("push-up"), true, gym, 1)).toBeCloseTo(0.6); // compound ×3, bodyweight ×0.2
    // A bodyweight move the lifter chose (a favourite, or swapped into) is drawn like any other.
    expect(drawWeight(ex("push-up"), true, gym, 1, true)).toBe(3);
    expect(drawWeight(ex("plank"), false, gym, 1, true)).toBe(1);
    expect(drawWeight(ex("lateral-raise"), false, gym, 1)).toBe(1);
  });

  it("multiplies by the lifter's own pick weight", () => {
    expect(drawWeight(ex("bench-press"), true, gym, 0.25)).toBe(1);
    expect(drawWeight(ex("lateral-raise"), false, gym, 0.2)).toBe(0.2);
  });
});

describe("rankMuscles", () => {
  it("trains only muscles at 55% or more, or 40% or more on a split day that has them", () => {
    const rec = { ...all(100), chest: 55, quads: 54, lats: 40, biceps: 39 };
    const full = rankMuscles(rec, all(0), 10, new Set(), null, zero);
    expect(full).toContain("chest");
    expect(full).not.toContain("quads");
    expect(full).not.toContain("lats");
    const split = rankMuscles(rec, all(0), 10, new Set(), new Set<Muscle>(["lats", "biceps", "quads"]), zero);
    expect(split.sort()).toEqual(["lats", "quads"]);
  });

  it("puts chest and the big muscles first, then arms, then glutes and the side and rear delts, the supporting muscles, and forearms and adductors last", () => {
    const order = rankMuscles(all(100), all(0), 10, new Set(), null, zero);
    // Chest, the one big muscle of the upper-body push, leads the big muscles when all else is equal.
    expect(order[0]).toBe("chest");
    expect(order.slice(1, 5).sort()).toEqual(["hamstrings", "lats", "quads", "upperBack"]);
    // Biceps and triceps come right after the big muscles (ARM_TIER).
    expect(order.slice(5, 7).sort()).toEqual(["biceps", "triceps"]);
    // Glutes get their work from every squat, deadlift and lunge, so they don't lead with the other big muscles.
    expect(order.slice(7, 10).sort()).toEqual(["glutes", "rearDelts", "sideDelts"]);
    // Front delts sit with the supporting muscles: every press already works them.
    expect(order.slice(10, 16).sort()).toEqual(["abs", "calves", "frontDelts", "lowerBack", "obliques", "traps"]);
    expect(order.slice(-2).sort()).toEqual(["adductors", "forearms"]);
  });

  it("measures the sets left against each muscle's own weekly goal", () => {
    // Ten sets is the big muscles' goal; biceps aim for seven (block.ts SET_SHARE). Seven done: biceps are there, quads aren't.
    const done = { ...all(0), biceps: 7, quads: 7 };
    const pair = new Set<Muscle>(["biceps", "triceps"]);
    expect(rankMuscles(all(100), done, 10, new Set(), pair, zero)).toEqual(["triceps", "biceps"]);
    expect(muscleSets(10, "quads")).toBe(10);
    expect(muscleSets(10, "biceps")).toBe(7);
    expect(muscleSets(10, "frontDelts")).toBe(5);
    expect(muscleSets(4, "adductors")).toBe(2);
  });

  it("boosts muscles that went recent sessions without direct work, capped at GAP_CAP", () => {
    const gap = { ...all(0), chest: 2, biceps: 3, triceps: 3 };
    const bigDay = new Set<Muscle>(["quads", "chest"]);
    expect(rankMuscles(all(100), all(0), 10, new Set(), bigDay, zero, gap)).toEqual(["chest", "quads"]);
    // Neglected biceps beat recently-trained quads even after recovery and weekly sets reset.
    const mix = new Set<Muscle>(["quads", "biceps"]);
    expect(rankMuscles(all(100), all(0), 10, new Set(), mix, zero, gap)).toEqual(["biceps", "quads"]);
    // The boost caps at GAP_CAP, so a huge gap never lifts a minor muscle past a fresh big muscle.
    const huge = { ...all(0), forearms: GAP_CAP + 20 };
    expect(rankMuscles(all(100), all(0), 10, new Set(), new Set<Muscle>(["chest", "forearms"]), zero, huge)).toEqual(["chest", "forearms"]);
  });

  it("ranks the muscle with more of this week's sets left first", () => {
    // Biceps has 8 of 10 sets done, triceps 2: triceps first.
    const order = rankMuscles(all(100), { ...all(0), biceps: 8, triceps: 2 }, 10, new Set(), new Set<Muscle>(["biceps", "triceps"]), zero);
    expect(order).toEqual(["triceps", "biceps"]);
    // Past the target counts as nothing left, not less than nothing: biceps at 30 of 10 ties with 10 of 10.
    const r = (doneBiceps: number) =>
      rankMuscles(
        { ...all(100), triceps: 99 },
        { ...all(0), biceps: doneBiceps, triceps: 10 },
        10,
        new Set(),
        new Set<Muscle>(["biceps", "triceps"]),
        zero,
      );
    expect(r(30)).toEqual(["biceps", "triceps"]);
    expect(r(9)).toEqual(["biceps", "triceps"]);
  });

  it("ranks the fresher muscle first when the sets left are the same", () => {
    const order = rankMuscles(
      { ...all(100), biceps: 60, triceps: 90 },
      all(0),
      10,
      new Set(),
      new Set<Muscle>(["biceps", "triceps"]),
      zero,
    );
    expect(order).toEqual(["triceps", "biceps"]);
  });

  it("puts a priority muscle ahead and gives it a third more sets to aim for", () => {
    const day = new Set<Muscle>(["biceps", "triceps"]);
    expect(rankMuscles(all(100), all(0), 10, new Set<Muscle>(["biceps"]), day, zero)[0]).toBe("biceps");
    expect(rankMuscles(all(100), all(0), 10, new Set<Muscle>(["triceps"]), day, zero)[0]).toBe("triceps");
    // With every regular set done, a priority muscle still has sets left and beats a fresher one.
    const done = { ...all(0), biceps: 10, triceps: 10 };
    expect(rankMuscles({ ...all(100), biceps: 70 }, done, 10, new Set<Muscle>(["biceps"]), day, zero)[0]).toBe("biceps");
  });

  it("adds a little noise from the seeded draw, never enough to swap clearly different muscles", () => {
    const day = new Set<Muscle>(["biceps", "triceps"]);
    // Equal scores: the draw decides, and it only ever adds.
    let k = 0;
    const seq = () => [0.9, 0.1][k++ % 2]!;
    expect(rankMuscles(all(100), all(0), 10, new Set(), day, seq)).toEqual(["biceps", "triceps"]);
    k = 1;
    expect(rankMuscles(all(100), all(0), 10, new Set(), day, seq)).toEqual(["triceps", "biceps"]);
    // A 10-point recovery gap outweighs the largest noise.
    let j = 0;
    const against = () => [0, 0.999][j++ % 2]!;
    expect(rankMuscles({ ...all(100), triceps: 90 }, all(0), 10, new Set(), day, against)).toEqual(["biceps", "triceps"]);
  });
});

describe("orderRank", () => {
  it("puts loaded compounds, bodyweight compounds, isolation work, then core and carries", () => {
    expect(orderRank(ex("back-squat"))).toBe(0);
    expect(orderRank(ex("pull-up"))).toBe(1);
    expect(orderRank(ex("barbell-curl"))).toBe(2);
    expect(orderRank(ex("plank"))).toBe(3);
    expect(orderRank(ex("farmers-carry"))).toBe(3); // a compound, but a carry
  });
});

describe("recentFor", () => {
  it("lists each muscle's exercises newest first, once each, from sets only", () => {
    const events: AppEvent[] = [
      makeSet({ exerciseId: "bench-press", at: NOW - 3 * DAY }),
      makeSet({ exerciseId: "db-bench-press", at: NOW - 2 * DAY }),
      makeSet({ exerciseId: "bench-press", at: NOW - DAY }),
      makeSet({ exerciseId: "no-such-lift", at: NOW - DAY }),
      { type: "warmup", id: "w1", at: NOW, sessionId: "s1", exerciseId: "push-up", weight: 0, reps: 5 } satisfies WarmupEvent,
    ];
    const recent = recentFor(events);
    expect(recent.get("chest")).toEqual(["bench-press", "db-bench-press"]);
    expect(recent.has("triceps")).toBe(false); // a helper muscle isn't a main one
    expect([...recent.keys()]).toEqual(["chest"]);
  });

  it("reads the very first event too", () => {
    expect(recentFor([makeSet({ exerciseId: "back-squat" })]).get("quads")).toEqual(["back-squat"]);
  });
});

describe("warm-up sets", () => {
  it("count for neither this week's sets nor recovery", () => {
    const warm: WarmupEvent = { type: "warmup", id: "w2", at: NOW, sessionId: "s1", exerciseId: "bench-press", weight: 40, reps: 5 };
    expect(weeklySets([warm], NOW - DAY).chest).toBe(0);
    expect(recovery([warm], NOW).chest).toBe(100);
  });
});

describe("addLeftoverSets", () => {
  const opts = { prio: new Set<Muscle>(), fixed: () => false, deload: false, call: "normal" as const, budget: 10_000, total: 0 };
  const extra = (i: PlanItem) => setSeconds(ex(i.exerciseId), i.target.reps) + i.restSec;

  it("adds one set to each exercise while time allows, and returns the new total", () => {
    const items = [item("bench-press"), item("barbell-curl")];
    const total = addLeftoverSets(items, opts);
    expect(items.map((i) => i.sets)).toEqual([4, 4]);
    expect(total).toBe(extra(items[0]!) + extra(items[1]!));
  });

  it("stops at five sets", () => {
    const items = [item("bench-press", { sets: 4 }), item("barbell-curl", { sets: 5 })];
    addLeftoverSets(items, opts);
    expect(items.map((i) => i.sets)).toEqual([5, 5]);
  });

  it("uses the time left exactly, and no more", () => {
    const a = item("bench-press");
    const cost = extra(a);
    const fits = [item("bench-press")];
    expect(addLeftoverSets(fits, { ...opts, budget: 1000 + cost, total: 1000 })).toBe(1000 + cost);
    expect(fits[0]!.sets).toBe(4);
    const short = [item("bench-press")];
    expect(addLeftoverSets(short, { ...opts, budget: 1000 + cost - 1, total: 1000 })).toBe(1000);
    expect(short[0]!.sets).toBe(3);
  });

  it("gives the one set there's time for to a priority muscle first", () => {
    const items = [item("bench-press"), item("barbell-curl")];
    const one = Math.max(extra(items[0]!), extra(items[1]!));
    addLeftoverSets(items, { ...opts, prio: new Set<Muscle>(["biceps"]), budget: one + 1 });
    expect(items.map((i) => i.sets)).toEqual([3, 4]);
    const plain = [item("bench-press"), item("barbell-curl")];
    addLeftoverSets(plain, { ...opts, budget: one + 1 });
    expect(plain.map((i) => i.sets)).toEqual([4, 3]);
  });

  it("adds nothing on a deload, an easy day, a lighter injured lift or a set count the lifter chose", () => {
    for (const o of [{ deload: true }, { call: "recover" as const }]) {
      const items = [item("bench-press")];
      expect(addLeftoverSets(items, { ...opts, ...o })).toBe(0);
      expect(items[0]!.sets).toBe(3);
    }
    const items = [item("bench-press", { injuryPct: 70 }), item("barbell-curl"), item("lateral-raise")];
    addLeftoverSets(items, { ...opts, fixed: (id) => id === "barbell-curl" });
    expect(items.map((i) => i.sets)).toEqual([3, 3, 4]);
    // A push day still gets them.
    const push = [item("bench-press")];
    addLeftoverSets(push, { ...opts, call: "push" });
    expect(push[0]!.sets).toBe(4);
  });
});

describe("trimToFit", () => {
  it("leaves a plan that fits alone, and doesn't change the one it was given", () => {
    const items = [item("bench-press", { sets: 5 }), item("barbell-curl", { sets: 4 })];
    expect(trimToFit(items, planSeconds(items))).toEqual(items);
    const cut = trimToFit(items, planSeconds(items) - 1);
    expect(cut.map((i) => i.sets)).toEqual([5, 3]);
    expect(items.map((i) => i.sets)).toEqual([5, 4]);
  });

  it("takes sets off the last exercise down to two, then moves to the one before", () => {
    const items = [item("bench-press", { sets: 5 }), item("barbell-curl", { sets: 4 })];
    const twoOff = trimToFit(items, planSeconds([item("bench-press", { sets: 5 }), item("barbell-curl", { sets: 2 })]));
    expect(twoOff.map((i) => i.sets)).toEqual([5, 2]);
    const more = trimToFit(items, planSeconds([item("bench-press", { sets: 4 }), item("barbell-curl", { sets: 2 })]));
    expect(more.map((i) => i.sets)).toEqual([4, 2]);
  });

  it("never goes below two sets, even when the plan still doesn't fit", () => {
    const items = [item("bench-press", { sets: 3 }), item("barbell-curl", { sets: 2 })];
    expect(trimToFit(items, 0).map((i) => i.sets)).toEqual([2, 2]);
    expect(trimToFit([], 0)).toEqual([]);
  });
});

describe("applyCall on a push day", () => {
  it("advances the first eligible compound (+1 rep, or weight up at top of range) and goes one rep closer to failure", () => {
    const items = [
      item("barbell-curl"),
      item("farmers-carry", { target: { weight: 20, reps: 40, rir: 2, note: "" } }),
      item("back-squat", { injuryPct: 70 }),
      item("front-squat", { fresh: true }),
      item("bench-press", { target: { weight: 60, reps: 8, rir: 2, note: "Same as last time" } }),
      item("db-bench-press"),
    ];
    applyCall(items, "push", false, gym);
    expect(items.map((i) => i.target.rir)).toEqual([2, 2, 2, 2, 1, 2]);
    expect(items[4]!.target.reps).toBe(9);
    expect(items[4]!.target.weight).toBe(60);
    expect(items[4]!.target.note).toBe(`Same as last time · ${t("note.push")}`);
    expect(items.some((i) => i.challenge)).toBe(false);

    // At the top of the muscle goal's 6–10 range, Push steps weight up and resets reps to 6.
    const top = [item("bench-press", { target: { weight: 60, reps: 10, rir: 2, note: "Hit every set" } })];
    applyCall(top, "push", false, gym, "muscle");
    expect(top[0]!.target).toEqual({
      weight: 62.5,
      reps: 6,
      rir: 1,
      note: `Hit every set · ${t("note.pushWeight")}`,
    });
  });

  it("never goes past 0 RIR, still bumps reps in Week 4, and keeps target steady on a challenge set", () => {
    const week4 = [item("bench-press", { target: { weight: 60, reps: 8, rir: 0, note: "x" } })];
    applyCall(week4, "push", false, gym);
    expect(week4[0]!.target).toEqual({ weight: 60, reps: 9, rir: 0, note: `x · ${t("note.push")}` });

    const chall = [item("bench-press", { target: { weight: 60, reps: 8, rir: 2, note: "x" } })];
    applyCall(chall, "push", true, gym);
    expect(chall[0]!.challenge).toBe(true);
    expect(chall[0]!.target).toEqual({ weight: 60, reps: 8, rir: 1, note: t("note.challenge") });
  });

  it("does nothing without a compound to push, or on a normal day", () => {
    const items = [item("barbell-curl"), item("lateral-raise")];
    applyCall(items, "push", true, gym);
    expect(items.map((i) => i.target.rir)).toEqual([2, 2]);
    expect(items.some((i) => i.challenge)).toBe(false);
    const normal = [item("bench-press")];
    applyCall(normal, "normal", true, gym);
    expect(normal[0]!.target.rir).toBe(2);
    expect(normal[0]!.challenge).toBeUndefined();
  });
});

describe("directGap", () => {
  it("is 0 for every muscle with no lifting history", () => {
    expect(directGap([], NOW)).toEqual(all(0));
  });

  it("counts sessions since each muscle's last direct (primary) set, capped at GAP_CAP", () => {
    const events: AppEvent[] = [
      // Oldest of 5 sessions: trained chest (falls past GAP_CAP = 4)
      makeSet({ sessionId: "s0", exerciseId: "bench-press", at: NOW - 10 * DAY }),
      // 4 sessions ago (index 3): trained biceps
      makeSet({ sessionId: "s1", exerciseId: "barbell-curl", at: NOW - 8 * DAY }),
      // 3 sessions ago (index 2): trained quads + glutes
      makeSet({ sessionId: "s2", exerciseId: "back-squat", at: NOW - 6 * DAY }),
      // 2 sessions ago (index 1): trained upperBack + lats (biceps is only secondary)
      makeSet({ sessionId: "s3", exerciseId: "barbell-row", at: NOW - 4 * DAY }),
      // Most recent (index 0): trained hamstrings + glutes
      makeSet({ sessionId: "s4", exerciseId: "romanian-deadlift", at: NOW - 2 * DAY }),
      // Ignored: rehab part, cardio, warm-up, and future set
      makeSet({ sessionId: "s5", exerciseId: "triceps-pushdown", at: NOW - DAY, partId: "rehab" }),
      makeSet({ sessionId: "s6", exerciseId: "cable-pushdown", at: NOW - DAY, partId: "rehab" }),
      makeSet({ sessionId: "s7", exerciseId: "treadmill-run", at: NOW - DAY }),
      makeSet({ sessionId: "s8", exerciseId: "bench-press", at: NOW + DAY }),
      {
        type: "warmup",
        id: "w-gap",
        at: NOW - DAY,
        sessionId: "s9",
        exerciseId: "bench-press",
        weight: 20,
        reps: 10,
      } satisfies WarmupEvent,
    ];
    const gap = directGap(events, NOW);
    expect(gap.hamstrings).toBe(0);
    expect(gap.glutes).toBe(0);
    expect(gap.upperBack).toBe(1);
    expect(gap.lats).toBe(1);
    expect(gap.quads).toBe(2);
    expect(gap.biceps).toBe(3); // secondary work on barbell-row does not reset direct gap
    expect(gap.chest).toBe(GAP_CAP); // s0 is older than the last GAP_CAP sessions
    expect(gap.triceps).toBe(GAP_CAP); // rehab set ignored
  });
});

describe("the whole plan", () => {
  const profile = makeProfile();
  const days = Array.from({ length: 14 }, (_, d) => NOW + d * DAY);

  it("never plans the same exercise twice", () => {
    for (const now of days)
      for (const minutes of [45, 90]) {
        const ids = generate({ gym, profile, events: [], minutes, now }).items.map((i) => i.exerciseId);
        expect(new Set(ids).size).toBe(ids.length);
      }
  });

  it("adds second exercises for a muscle once every ranked muscle has one", () => {
    const plan = generate({ gym, profile, events: [], minutes: 90, now: NOW, muscles: ["chest"] });
    expect(plan.items.length).toBeGreaterThan(1);
    expect(plan.items.every((i) => i.focus === "chest")).toBe(true);
  });

  it("on a split day takes only exercises whose main muscles are all in it", () => {
    // A back squat works quads and glutes, so a quads-only day leaves it out.
    for (const now of days) {
      const plan = generate({ gym, profile, events: [], minutes: 60, now, muscles: ["quads"] });
      for (const i of plan.items) expect(ex(i.exerciseId).primary).toEqual(["quads"]);
    }
  });

  it("never plans cardio or ladder-only steps", () => {
    for (const now of days)
      for (const plan of [
        generate({ gym, profile, events: [], minutes: 90, now }),
        generate({ gym, profile, events: [], minutes: 60, now, muscles: ["abs", "obliques"] }),
      ])
        for (const i of plan.items) {
          expect(ex(i.exerciseId).pattern).not.toBe("cardio");
          expect(LADDER_ONLY.has(i.exerciseId)).toBe(false);
        }
  });

  it("only makes a challenge on a push day that asked for one", () => {
    for (const now of days.slice(0, 5)) {
      expect(generate({ gym, profile, events: [], minutes: 45, now, call: "push" }).challenge).toBe(false);
      expect(generate({ gym, profile, events: [], minutes: 45, now, call: "push", challenge: true }).challenge).toBe(true);
    }
  });

  it("leaves out a muscle under 55%, even with an hour and a half to fill", () => {
    const tired = makeSets(6, { exerciseId: "back-squat", at: NOW - 16 * 3600_000 });
    expect(recovery(tired, NOW).quads).toBe(53);
    expect(generate({ gym, profile, events: tired, minutes: 90, now: NOW }).items.map((i) => i.focus)).not.toContain("quads");
  });

  it("includes direct chest, biceps and triceps work across several spaced-out workouts", () => {
    for (const [minutes, gapDays, sessions] of [
      [45, 2, 4],
      [45, 3, 5],
      // Six short workouts: ten days, by which the two-week rule (`overdue`) has put arms first.
      [30, 2, 6],
    ] as const) {
      const seen = new Set<Muscle>();
      const evs: AppEvent[] = [];
      for (let i = 0; i < sessions; i++) {
        const now = NOW + i * gapDays * DAY;
        const plan = generate({ gym, profile: makeProfile({ minutes }), events: evs, minutes, now });
        const sessionId = `sim-${minutes}-${gapDays}-${i}`;
        for (const it of plan.items) {
          for (const m of ex(it.exerciseId).primary) seen.add(m);
          evs.push(...makeSets(it.sets, { sessionId, exerciseId: it.exerciseId, at: now + 60_000 }));
        }
      }
      expect(seen.has("chest"), `${minutes}m every ${gapDays}d should train chest`).toBe(true);
      expect(seen.has("biceps"), `${minutes}m every ${gapDays}d should train biceps`).toBe(true);
      expect(seen.has("triceps"), `${minutes}m every ${gapDays}d should train triceps`).toBe(true);
    }
  });
});

describe("overdue", () => {
  const chestOnly = (daysAgo: number) => makeSets(3, { exerciseId: "bench-press", at: NOW - daysAgo * DAY });

  it("is empty with no lifting history, so a new lifter's first plan isn't reordered", () => {
    expect(overdue([], NOW)).toEqual({});
  });

  it("marks every muscle of an area that had no direct set for DUE_DAYS, with the days waited", () => {
    const events = [...chestOnly(DUE_DAYS), ...makeSets(3, { exerciseId: "lat-pulldown", at: NOW - (DUE_DAYS - 1) * DAY })];
    const due = overdue(events, NOW);
    expect(due.chest).toBe(DUE_DAYS);
    // Lats were trained a day later: one day short, and upper back is covered by the same area.
    expect(due.lats).toBeUndefined();
    expect(due.upperBack).toBeUndefined();
    // Areas never trained count from the lifter's first lifting set.
    expect(due.biceps).toBe(DUE_DAYS);
    expect(due.frontDelts).toBe(DUE_DAYS);
    expect(due.sideDelts).toBe(DUE_DAYS);
    // Incline is chest work: front delts help, so it does not cover the shoulder area.
    const afterIncline = overdue([...chestOnly(DUE_DAYS), ...makeSets(3, { exerciseId: "incline-bench-press", at: NOW - DAY })], NOW);
    expect(afterIncline.chest).toBeUndefined();
    expect(afterIncline.frontDelts).toBe(DUE_DAYS);
    expect(afterIncline.sideDelts).toBe(DUE_DAYS);
    expect(due.abs).toBe(DUE_DAYS);
    // Legs are four areas: quads, hamstrings, glutes and calves each wait on their own.
    expect(due.calves).toBe(DUE_DAYS);
    expect(due.hamstrings).toBe(DUE_DAYS);
    // Muscles outside the areas (forearms, traps) are never due.
    expect(due.forearms).toBeUndefined();
    expect(due.traps).toBeUndefined();
  });

  it("counts calendar days, and only primary muscles of lifting sets", () => {
    // Late one evening to early in the morning nine days on is nine days, not eight and a bit.
    const evening = new Date(NOW - DUE_DAYS * DAY).setHours(22, 0, 0, 0);
    const morning = new Date(NOW).setHours(6, 0, 0, 0);
    expect(overdue([makeSet({ exerciseId: "bench-press", at: evening })], morning).chest).toBe(DUE_DAYS);
    // The bench press has triceps as a helper: that isn't direct work for them.
    const recent = [...chestOnly(DUE_DAYS + 3), ...chestOnly(1)];
    expect(overdue(recent, NOW).chest).toBeUndefined();
    expect(overdue(recent, NOW).triceps).toBe(DUE_DAYS + 3);
    // Rehab parts and sets after `now` don't count.
    const rehab = [
      ...chestOnly(DUE_DAYS + 3),
      makeSet({ exerciseId: "bench-press", at: NOW - DAY, partId: "rehab" }),
      makeSet({ exerciseId: "bench-press", at: NOW + DAY }),
    ];
    expect(overdue(rehab, NOW).chest).toBe(DUE_DAYS + 3);
  });

  it("covers the whole body: chest, back, shoulders, biceps, triceps, abs and the legs in four parts", () => {
    const flat = COVER_GROUPS.flat();
    for (const m of [
      "chest",
      "lats",
      "upperBack",
      "frontDelts",
      "sideDelts",
      "rearDelts",
      "biceps",
      "triceps",
      "quads",
      "hamstrings",
      "glutes",
      "calves",
      "abs",
    ] as const)
      expect(flat).toContain(m);
    // A squat covers quads and glutes, but not the hamstrings or calves.
    const squat = overdue(
      [
        ...makeSets(3, { exerciseId: "bench-press", at: NOW - DUE_DAYS * DAY }),
        ...makeSets(3, { exerciseId: "back-squat", at: NOW - DAY }),
      ],
      NOW,
    );
    expect(squat.quads).toBeUndefined();
    expect(squat.glutes).toBeUndefined();
    expect(squat.hamstrings).toBe(DUE_DAYS);
    expect(squat.calves).toBe(DUE_DAYS);
    expect(new Set(flat).size).toBe(flat.length);
    expect(DUE_DAYS).toBeLessThan(14);
  });
});

describe("rear delts and the lower back as areas of their own", () => {
  it("are due when presses and squats were the only shoulder and leg work", () => {
    const events = [
      ...makeSets(3, { exerciseId: "bench-press", at: NOW - 12 * DAY }),
      ...makeSets(3, { exerciseId: "overhead-press", at: NOW - 3 * DAY }),
      ...makeSets(3, { exerciseId: "back-squat", at: NOW - 3 * DAY }),
    ];
    const due = overdue(events, NOW);
    expect(COVER_GROUPS).toHaveLength(12);
    expect(due.frontDelts).toBeUndefined();
    expect(due.sideDelts).toBeUndefined();
    expect(due.rearDelts).toBe(12);
    expect(due.lowerBack).toBe(12);
    // A rear delt lift or a deadlift settles them.
    const after = overdue(
      [...events, makeSet({ exerciseId: "rear-delt-fly", at: NOW - DAY }), makeSet({ exerciseId: "deadlift", at: NOW - DAY })],
      NOW,
    );
    expect(after.rearDelts).toBeUndefined();
    expect(after.lowerBack).toBeUndefined();
  });

  it("gives due rear delts their turn even when another delt already leads", () => {
    const events = [
      ...makeSets(3, { exerciseId: "rear-delt-fly", at: NOW - 12 * DAY }),
      ...[
        "bench-press",
        "barbell-row",
        "overhead-press",
        "back-squat",
        "romanian-deadlift",
        "deadlift",
        "barbell-curl",
        "cable-pushdown",
        "calf-raise",
        "crunch",
      ].flatMap((exerciseId) => makeSets(3, { exerciseId, at: NOW - 4 * DAY })),
    ];
    const plan = generate({ gym, profile: makeProfile(), events, minutes: 60, now: NOW });
    const rear = plan.items.find((i) => ex(i.exerciseId).primary.includes("rearDelts"));
    expect(rear?.overdue).toBe(12);
  });
});

describe("rankMuscles with areas that are due", () => {
  it("puts a due muscle first, longest wait first, whatever its recovery", () => {
    const rec = { ...all(100), biceps: 30, chest: 50 };
    const order = rankMuscles(rec, all(0), 10, new Set(), null, zero, undefined, { biceps: 9, chest: 12 });
    expect(order.slice(0, 2)).toEqual(["chest", "biceps"]);
    // Without the wait, both are too tired to be picked at all.
    const plain = rankMuscles(rec, all(0), 10, new Set(), null, zero);
    expect(plain).not.toContain("biceps");
    expect(plain).not.toContain("chest");
  });

  it("still leaves a due muscle out of a split day that doesn't train it", () => {
    const legs = new Set<Muscle>(["quads", "hamstrings"]);
    expect(rankMuscles(all(100), all(0), 10, new Set(), legs, zero, undefined, { chest: 12, quads: 9 })).toEqual(["quads", "hamstrings"]);
  });
});

describe("the two-week rule in the whole plan", () => {
  it("starts with the area that waited, marks it and says so", () => {
    // Legs and back three days ago, chest last trained twelve days ago.
    const events = [
      ...makeSets(4, { exerciseId: "bench-press", at: NOW - 12 * DAY }),
      ...makeSets(4, { exerciseId: "back-squat", at: NOW - 12 * DAY }),
      ...makeSets(4, { exerciseId: "barbell-row", at: NOW - 12 * DAY }),
      ...makeSets(4, { exerciseId: "romanian-deadlift", at: NOW - 12 * DAY }),
      ...makeSets(4, { exerciseId: "back-squat", at: NOW - 3 * DAY }),
      ...makeSets(4, { exerciseId: "barbell-row", at: NOW - 3 * DAY }),
      ...makeSets(4, { exerciseId: "romanian-deadlift", at: NOW - 3 * DAY }),
    ];
    const plan = generate({ gym, profile: makeProfile(), events, minutes: 45, now: NOW });
    const chest = plan.items.find((i) => ex(i.exerciseId).primary.includes("chest"));
    expect(chest?.overdue).toBe(12);
    const waited = plan.items.filter((i) => i.overdue);
    // One exercise per area that waited: the front and side delts are one area, the rear delts another.
    const delts = waited.filter((i) => ["frontDelts", "sideDelts"].includes(i.focus));
    expect(delts.length).toBeLessThanOrEqual(1);
    const ctx = whyContext(plan, events, makeProfile(), NOW);
    expect(itemWhy(chest!, ctx).pick).toBe(t("why.pickDue", { muscle: MUSCLE_LABEL.chest, days: 12 }));
    // Nothing waited in the areas trained three days ago.
    for (const i of plan.items) if (ex(i.exerciseId).primary.includes("quads")) expect(i.overdue).toBeUndefined();
  });

  it("trains every area at least once every two weeks, even on two short workouts a week", () => {
    for (const preset of ["commercial", "dumbbells"] as const) {
      const g = makeTestGym(preset);
      const evs: AppEvent[] = [];
      const last = new Map<readonly Muscle[], number>();
      for (let day = 0; day < 56; day++) {
        if (day % 7 !== 0 && day % 7 !== 3) continue;
        const now = NOW + day * DAY;
        const plan = generate({ gym: g, profile: makeProfile({ minutes: 30 }), events: evs, minutes: 30, now });
        for (const it of plan.items) {
          for (const area of COVER_GROUPS) if (ex(it.exerciseId).primary.some((m) => area.includes(m))) last.set(area, day);
          evs.push(...makeSets(it.sets, { sessionId: `two-${preset}-${day}`, exerciseId: it.exerciseId, at: now + 60_000 }));
        }
        for (const area of COVER_GROUPS)
          expect(day - (last.get(area) ?? 0), `${preset}, day ${day}: ${area.join("/")}`).toBeLessThanOrEqual(14);
      }
    }
  });
});

describe("preferLoaded", () => {
  const none = () => false;
  const ids = (list: ReturnType<typeof preferLoaded>) => list.map((e) => e.id);

  it("knows the loaded versions of bodyweight moves", () => {
    expect(LOADED_TWINS.get("reverse-lunge")).toEqual(["db-reverse-lunge", "barbell-reverse-lunge"]);
    expect(LOADED_TWINS.get("step-up")).toContain("db-step-up");
    for (const [id, twins] of LOADED_TWINS) {
      expect(ex(id).load).toBe("bodyweight");
      for (const twin of twins) {
        expect(ex(twin).load).not.toBe("bodyweight");
        expect(ex(twin).pattern).toBe(ex(id).pattern);
      }
    }
  });

  it("drops a bodyweight move when its loaded version is on offer", () => {
    expect(ids(preferLoaded([ex("reverse-lunge"), ex("db-reverse-lunge"), ex("back-squat")], none))).toEqual([
      "db-reverse-lunge",
      "back-squat",
    ]);
  });

  it("keeps it when no loaded version is on offer, the lifter keeps it, or never beside its loaded version", () => {
    expect(ids(preferLoaded([ex("reverse-lunge"), ex("back-squat")], none))).toEqual(["reverse-lunge", "back-squat"]);
    expect(ids(preferLoaded([ex("reverse-lunge"), ex("db-reverse-lunge")], (id) => id === "reverse-lunge"))).toEqual([
      "reverse-lunge",
      "db-reverse-lunge",
    ]);
    expect(ids(preferLoaded([ex("reverse-lunge")], none, new Set(["db-reverse-lunge"])))).toEqual([]);
  });

  it("a dumbbell gym never plans a bodyweight move that has a dumbbell version", () => {
    const dbGym = makeTestGym("dumbbells");
    const profile = makeProfile();
    for (let d = 0; d < 28; d++)
      for (const muscles of [undefined, ["quads", "glutes"] as const]) {
        const plan = generate({ gym: dbGym, profile, events: [], minutes: 60, now: NOW + d * DAY, muscles: muscles && [...muscles] });
        for (const i of plan.items) {
          const twins = LOADED_TWINS.get(i.exerciseId) ?? [];
          expect(twins.filter((id) => id.startsWith("db-"))).toEqual([]);
        }
      }
  });
});

// The critique round (Melvin, 2026-12-03: "do them all"): one compound per movement, rest between direct work,
// bodyweight classics, anchor lifts, the budgeted change-up and sets by muscle size.
const HOUR = 3600_000;
const MOVE_PATTERNS = new Set(["squat", "hinge", "lunge", "hpush", "vpush", "hpull", "vpull"]);
/** A lifter some months in (so the change-up and anchors apply), who then follows the plan on the given days. */
function followed(preset: "commercial" | "dumbbells", every: number, days: number, minutes = 60) {
  const g = makeTestGym(preset);
  const profile = makeProfile({ activeGymId: g.id, minutes });
  const evs: AppEvent[] = [makeSet({ at: NOW - 120 * DAY })];
  const plans: ReturnType<typeof generate>[] = [];
  for (let day = 0; day < days; day += every) {
    const now = NOW + day * DAY;
    const plan = generate({ gym: g, profile, events: evs, minutes, now });
    plans.push(plan);
    for (const it of plan.items)
      evs.push(...makeSets(it.sets, { sessionId: `f-${preset}-${day}`, exerciseId: it.exerciseId, at: now + 60_000 }));
  }
  return { plans, events: evs, profile };
}

describe("bodyweight classics", () => {
  it("are pull-ups, chin-ups, dips, hanging leg raises and back extensions, all bodyweight lifts", () => {
    expect([...BODYWEIGHT_CLASSICS].sort()).toEqual(["back-extension", "chin-up", "dip", "hanging-leg-raise", "pull-up"]);
    for (const id of BODYWEIGHT_CLASSICS) expect(ex(id).load).toBe("bodyweight");
  });

  it("aren't picked less often in a gym with weights, the way push-ups are", () => {
    expect(light(ex("push-up"), gym)).toBe(true);
    for (const id of BODYWEIGHT_CLASSICS) expect(light(ex(id), gym), id).toBe(false);
    expect(light(ex("push-up"), gym, true)).toBe(false); // the lifter's own pick
    expect(light(ex("push-up"), { equipment: ["pullupBar"] })).toBe(false); // nothing to load in this gym
    expect(light(ex("bench-press"), gym)).toBe(false);
    expect(drawWeight(ex("pull-up"), true, gym, 1)).toBe(3);
    expect(drawWeight(ex("push-up"), true, gym, 1)).toBeCloseTo(3 * BODYWEIGHT_SHARE);
  });

  it("never stand in for chest's weighted press in a gym with weights", () => {
    for (const preset of ["commercial", "dumbbells"] as const) {
      for (const plan of followed(preset, 2, 60).plans) {
        const chest = plan.items.filter((i) => i.focus === "chest");
        if (chest.length)
          expect(
            chest.some((i) => ex(i.exerciseId).load !== "bodyweight"),
            preset,
          ).toBe(true);
      }
    }
  });
});

describe("lastDirect", () => {
  it("is each muscle's newest set as a main muscle, leaving out rehab, cardio and sets still to come", () => {
    const events = [
      makeSet({ exerciseId: "bench-press", at: NOW - 3 * DAY }),
      makeSet({ exerciseId: "bench-press", at: NOW - DAY }),
      makeSet({ exerciseId: "bench-press", at: NOW - 2 * DAY }),
      makeSet({ exerciseId: "back-squat", at: NOW - HOUR, partId: "rehab" }),
      makeSet({ exerciseId: "barbell-row", at: NOW + HOUR }),
    ];
    const last = lastDirect(events, NOW);
    expect(last.get("chest")).toBe(NOW - DAY);
    // Triceps help the bench press: a helper muscle isn't direct work.
    expect(ex("bench-press").secondary).toContain("triceps");
    expect(last.has("triceps")).toBe(false);
    expect(last.has("quads")).toBe(false);
    expect(last.has("lats")).toBe(false);
  });
});

describe("rest between direct work", () => {
  const plan = (hoursAgo: number, id: string) =>
    generate({ gym, profile: makeProfile(), events: [makeSet({ exerciseId: id, at: NOW - hoursAgo * HOUR })], minutes: 60, now: NOW });
  const trains = (p: ReturnType<typeof generate>, m: Muscle) => p.items.some((i) => ex(i.exerciseId).primary.includes(m));

  it("keeps a big muscle out for 40 hours after its last direct set, however fresh the recovery map says it is", () => {
    // One set leaves chest far above the 55% gate, so only the rest rule can leave it out.
    const events = [makeSet({ exerciseId: "bench-press", at: NOW - 30 * HOUR })];
    expect(recovery(events, NOW).chest).toBeGreaterThan(55);
    expect(REST_HOURS).toEqual({ large: 40, small: 18 });
    // Every hour up to the 40th: a different gym each time, so a different draw.
    for (let h = 0; h < 10; h++) {
      const g = makeTestGym("commercial", "kg", { id: `rest-${h}` });
      const p = generate({ gym: g, profile: makeProfile({ activeGymId: g.id }), events, minutes: 60, now: NOW + h * HOUR - 1 });
      expect(trains(p, "chest"), `hour ${30 + h}`).toBe(false);
    }
    let after = 0;
    for (let d = 0; d < 10; d++) {
      const p = generate({ gym, profile: makeProfile(), events, minutes: 60, now: NOW + 11 * HOUR + d * DAY });
      if (trains(p, "chest")) after++;
    }
    expect(after).toBeGreaterThan(0);
  });

  it("gives a small muscle 18 hours", () => {
    expect(trains(plan(12, "barbell-curl"), "biceps")).toBe(false);
  });

  it("never trains the same big muscle on back-to-back days when the plan is followed daily", () => {
    const { plans } = followed("commercial", 1, 28);
    const BIG: Muscle[] = ["chest", "lats", "upperBack", "quads", "hamstrings", "glutes"];
    for (let i = 1; i < plans.length; i++) {
      for (const m of BIG) {
        const direct = (p: ReturnType<typeof generate>) => p.items.some((it) => !it.overdue && ex(it.exerciseId).primary.includes(m));
        expect(direct(plans[i - 1]!) && direct(plans[i]!), `day ${i}: ${m}`).toBe(false);
      }
    }
  });
});

describe("one compound lift per movement", () => {
  it("never plans two squats, two rows or two deadlifts in a full-body workout", () => {
    for (const preset of ["commercial", "dumbbells"] as const) {
      for (const minutes of [30, 60, 90]) {
        for (const plan of followed(preset, 2, 40, minutes).plans) {
          const moves = plan.items
            .filter((i) => !i.overdue)
            .map((i) => ex(i.exerciseId))
            .filter((e) => e.compound && MOVE_PATTERNS.has(e.pattern))
            .map((e) => e.pattern);
          expect(new Set(moves).size, `${preset} ${minutes}: ${plan.items.map((i) => i.exerciseId).join(", ")}`).toBe(moves.length);
        }
      }
    }
  });
});

describe("changeUpDue", () => {
  const usual = (id: string) => id !== "db-fly";
  const day = (n: number, id = "bench-press") => makeSets(3, { exerciseId: id, at: NOW - n * DAY });

  it("is true once the last lifting days, as many as the gap, held only usual lifts", () => {
    expect(changeUpDue([...day(3), ...day(2), ...day(1)], NOW, 3, usual)).toBe(true);
    expect(changeUpDue([...day(2), ...day(1)], NOW, 3, usual)).toBe(false); // not enough lifting days yet
    expect(changeUpDue([], NOW, 3, usual)).toBe(false);
  });

  it("waits after an unusual lift until the gap has passed", () => {
    expect(changeUpDue([...day(3), ...day(2, "db-fly"), ...day(1)], NOW, 3, usual)).toBe(false);
    expect(changeUpDue([...day(4, "db-fly"), ...day(3), ...day(2), ...day(1)], NOW, 3, usual)).toBe(true);
    // Days after `now` don't count.
    expect(changeUpDue([...day(3), ...day(2), ...day(1), ...day(-1, "db-fly")], NOW, 3, usual)).toBe(true);
  });
});

describe("the change-up", () => {
  it("is at most one unusual lift a workout, never one of the first two, and says so", () => {
    let flagged = 0;
    for (const preset of ["commercial", "dumbbells"] as const) {
      const { plans, events, profile } = followed(preset, 2, 120);
      plans.forEach((plan, n) => {
        const odd = plan.items.filter((i) => popularity(i.exerciseId) === "niche" && !i.overdue);
        expect(odd.length, `${preset} ${n}`).toBeLessThanOrEqual(1);
        const ups = plan.items.filter((i) => i.changeUp);
        expect(ups.length).toBeLessThanOrEqual(1);
        for (const up of ups) {
          flagged++;
          expect(popularity(up.exerciseId)).toBe("niche");
          expect(plan.items.indexOf(up)).toBeGreaterThanOrEqual(2);
          const why = itemWhy(up, whyContext(plan, events, profile, NOW + n * 2 * DAY)).pick;
          expect(why).toContain(t("why.changeUp", { pick: "" }));
        }
      });
    }
    expect(flagged).toBeGreaterThan(0);
  });

  it("never comes in a new lifter's first weeks", () => {
    const g = makeTestGym("commercial");
    for (let d = 0; d < 30; d++) {
      const p = generate({ gym: g, profile: makeProfile({ activeGymId: g.id }), events: [], minutes: 60, now: NOW + d * DAY });
      expect(p.items.some((i) => i.changeUp)).toBe(false);
    }
  });
});

describe("anchor lifts", () => {
  it("bring the staple compound a muscle had last time back most of the time", () => {
    const { plans } = followed("commercial", 2, 160);
    const last = new Map<Muscle, string>();
    let same = 0;
    let turns = 0;
    for (const plan of plans) {
      const first = new Map<Muscle, string>();
      // The first compound lift each big muscle leads in a workout.
      for (const i of plan.items)
        if (ex(i.exerciseId).compound && !i.overdue && !i.changeUp && !first.has(i.focus)) first.set(i.focus, i.exerciseId);
      // Chest takes turns between flat and incline, so that slot is checked in the next test.
      for (const m of ["quads", "lats", "upperBack", "hamstrings"] as const) {
        const now = first.get(m);
        if (!now) continue;
        if (last.has(m)) {
          turns++;
          if (last.get(m) === now) same++;
        }
        last.set(m, now);
      }
    }
    expect(turns).toBeGreaterThan(60);
    // About 80% with anchors; keeping last time's pick alone gives about half.
    expect(same / turns).toBeGreaterThan(0.7);
  });

  it("turns chest from flat bench to incline, and back, when the gym has both", () => {
    expect(otherChestAngle("bench-press")).toBe(CHEST_INCLINE);
    expect(otherChestAngle("incline-bench-press")).toBe(CHEST_FLAT);
    expect(ex("incline-bench-press").primary).toEqual(["chest"]);
    expect(ex("incline-bench-press").secondary).toEqual(["triceps", "frontDelts"]);
    const { plans } = followed("commercial", 2, 80);
    const presses: string[] = [];
    for (const plan of plans) {
      const chest = plan.items.find((i) => i.focus === "chest" && (CHEST_FLAT.has(i.exerciseId) || CHEST_INCLINE.has(i.exerciseId)));
      if (chest) presses.push(chest.exerciseId);
    }
    expect(presses.length).toBeGreaterThan(8);
    let turned = 0;
    let pairs = 0;
    for (let i = 1; i < presses.length; i++) {
      const a = otherChestAngle(presses[i - 1]!);
      const b = otherChestAngle(presses[i]!);
      if (!a || !b) continue;
      pairs++;
      if (a !== b) turned++;
    }
    expect(pairs).toBeGreaterThan(6);
    // Most chest days take the other angle; a favourite or a miss of the keep chance can repeat.
    expect(turned / pairs).toBeGreaterThan(0.55);
    expect(presses.some((id) => CHEST_FLAT.has(id))).toBe(true);
    expect(presses.some((id) => CHEST_INCLINE.has(id))).toBe(true);
  });
});

describe("sets by muscle size", () => {
  it("gives small muscles a share of the week's sets, never under two", () => {
    expect(muscleSets(12, "chest")).toBe(12);
    expect(muscleSets(12, "quads")).toBe(12);
    expect(muscleSets(12, "biceps")).toBe(8);
    expect(muscleSets(12, "frontDelts")).toBe(6);
    expect(muscleSets(12, "forearms")).toBe(5);
    expect(muscleSets(3, "forearms")).toBe(2);
    for (const m of MUSCLES) expect(muscleSets(16, m)).toBeLessThanOrEqual(16);
  });

  it("gives the one extra set there's time for to a big muscle before a small one, whatever the order", () => {
    const opts = { prio: new Set<Muscle>(), fixed: () => false, deload: false, call: "normal" as const, total: 0 };
    const items = [item("barbell-curl"), item("bench-press")];
    const one = Math.max(...items.map((i) => setSeconds(ex(i.exerciseId), i.target.reps) + i.restSec));
    addLeftoverSets(items, { ...opts, budget: one + 1 });
    expect(items.map((i) => i.sets)).toEqual([3, 4]);
  });
});
