import { describe, expect, it } from "vitest";

import { shapeBody } from "../../bodyShape";
import { EXERCISES } from "../../exercises";
import { MUSCLES } from "../../types";
import { DANCE_ID } from "../dance";
import { jointsAt, placeVec, REGIONS, samples } from "../mesh";
import { motionFor } from "../motions";
import { BODIES, len, sub, type Body, type BodyKey, type Joints, type Vec } from "../rig";
import { plantFeet } from "./footing";
import { figureMuscles, loadFigure, perform, type Figure, type Performer } from "./index";

const FIGURES: Record<BodyKey, Figure> = { male: await loadFigure("male"), female: await loadFigure("female") };
const KEYS: BodyKey[] = ["male", "female"];
const at = (J: Joints, name: string) => (J as unknown as Record<string, Vec>)[name]!;

const skinAt = (p: Performer, t: number, quiet = false) => {
  const out = new Float32Array(p.figure.n * 3);
  p.skin(p.moment(t, quiet), out);
  return out;
};
/** The points a bone (by name) carries most. */
function pointsOf(F: Figure, name: RegExp) {
  const out: number[] = [];
  for (let i = 0; i < F.n; i++) {
    let own = "";
    let most = 0;
    for (let k = F.from[i]!; k < F.from[i + 1]!; k++)
      if (F.share[k]! > most) {
        most = F.share[k]!;
        own = F.bones[F.bone[k]!]!;
      }
    if (name.test(own)) out.push(i);
  }
  return out;
}
/** The width of the figure across the points between two heights, side to side. */
function wide(F: Figure, from: number, to: number) {
  let z = 0;
  for (const i of pointsOf(F, /torso|clav|thigh/))
    if (F.rest[i * 3 + 1]! > from && F.rest[i * 3 + 1]! < to) z = Math.max(z, F.rest[i * 3 + 2]!);
  return z * 2;
}

describe("the athletes the figure is drawn from", () => {
  for (const key of KEYS) {
    const F = FIGURES[key];
    it(`${key}: every point is carried in full, and every line and face uses real points`, () => {
      for (let i = 0; i < F.n; i++) {
        let all = 0;
        for (let k = F.from[i]!; k < F.from[i + 1]!; k++) {
          all += F.share[k]!;
          expect(F.bone[k]!).toBeLessThan(F.bones.length);
        }
        expect(all, `point ${i}`).toBeCloseTo(1, 4);
      }
      expect(F.lines.every((i) => i < F.n)).toBe(true);
      expect(F.tris.every((i) => i < F.n)).toBe(true);
      expect(F.rest.every(Number.isFinite)).toBe(true);
    });

    it(`${key}: faces wind outward, on both sides`, () => {
      let volume = 0;
      const p = F.rest;
      for (let i = 0; i < F.tris.length; i += 3) {
        const [a, b, c] = [F.tris[i]! * 3, F.tris[i + 1]! * 3, F.tris[i + 2]! * 3];
        volume +=
          p[a]! * (p[b + 1]! * p[c + 2]! - p[b + 2]! * p[c + 1]!) +
          p[a + 1]! * (p[b + 2]! * p[c]! - p[b]! * p[c + 2]!) +
          p[a + 2]! * (p[b]! * p[c + 1]! - p[b + 1]! * p[c]!);
      }
      // a grown body is about 60 to 100 litres
      expect(volume / 6).toBeGreaterThan(0.04);
      expect(volume / 6).toBeLessThan(0.12);
    });
  }

  it("draws a V-shaped man, and a woman with a waist whose hips are no wider than her shoulders", () => {
    for (const key of KEYS) {
      const F = FIGURES[key];
      const hips = F.joints.thigh_r![1];
      const shoulders = F.joints.upperarm_r![1];
      const up = (a: number, b: number) => wide(F, hips + (shoulders - hips) * a, hips + (shoulders - hips) * b);
      const waist = Math.min(up(0.35, 0.45), up(0.45, 0.55));
      expect(waist, key).toBeLessThan(up(0.7, 0.95) * 0.86);
      expect(waist, key).toBeLessThan(up(-0.1, 0.15) * 0.96);
      expect(up(-0.1, 0.15), key).toBeLessThan(up(0.7, 1.05) * 1.02);
    }
  });
});

describe("performing an exercise", () => {
  const LIFTS = [
    "back-squat",
    "bench-press",
    "deadlift",
    "push-up",
    "side-plank",
    "power-clean",
    "kb-swing",
    DANCE_ID,
    "stretch:cat-cow",
    null,
  ];
  for (const key of KEYS)
    it(`${key}: moves smoothly, without a broken point, and comes back to where it started`, () => {
      const F = FIGURES[key];
      for (const id of LIFTS) {
        const p = perform(id, BODIES[key], F);
        for (let i = 0; i < 8; i++) expect(skinAt(p, (i / 8) * p.rep).every(Number.isFinite), `${id}`).toBe(true);
        const a = p.moment(0).J;
        const b = p.moment(p.rep).J;
        for (const k of ["hipC", "handL", "handR", "kneeL", "elbowR"])
          expect(len(sub(at(a, k), at(b, k))), `${id} ${k}`).toBeLessThan(0.02);
      }
    });

  it("keeps planted feet and hands where the exercise put them", () => {
    for (const id of ["back-squat", "overhead-press", "push-up", "pull-up", "plank"]) {
      const p = perform(id, BODIES.male, FIGURES.male);
      const from = p.moment(0).J;
      const hands = !/squat|press/.test(id);
      for (let i = 1; i < 12; i++) {
        const J = p.moment((i / 12) * p.rep).J;
        for (const k of ["ankleL", "ankleR", ...(hands ? ["handL", "handR"] : [])])
          if (id !== "pull-up" || k.startsWith("hand")) expect(len(sub(at(J, k), at(from, k))), `${id} ${k}`).toBeLessThan(0.002);
      }
    }
  });

  // Melvin, 2026-12-26: "Make breathing more subtle, it's way too exaggerated".
  it("breathes just enough to see: the chest moves 0.8 to 1.8 cm, and not at all in Lean mode", () => {
    for (const key of KEYS) {
      const F = FIGURES[key];
      const p = perform("lat-pulldown", BODIES[key], F);
      const chest = pointsOf(F, /torso/);
      const moment = p.posed(0);
      const range = (breath: number) => {
        const out = new Float32Array(F.n * 3);
        p.skin({ ...moment, breath }, out);
        return out;
      };
      const [air, none] = [range(0.5), range(-0.5)];
      const most = Math.max(...chest.map((i) => Math.hypot(...[0, 1, 2].map((k) => air[i * 3 + k]! - none[i * 3 + k]!))));
      expect(most, key).toBeGreaterThan(0.008);
      expect(most, key).toBeLessThan(0.018);
      expect(p.moment(1, true).breath).toBe(0);
    }
  });
});

describe("the bar and the hands", () => {
  // Melvin, 2026-12-26: "on back squats the bar intersections with the lifters back, fix that".
  it("rests the bar on the skin, never in it", () => {
    const BAR = 0.014;
    const shaped = shapeBody("male", { heightCm: 176, weightKg: 110, bodyFat: 32 });
    const cases: [string, Body, Figure][] = [
      "back-squat",
      "bench-press",
      "deadlift",
      "behind-neck-press",
      "barbell-lunge",
      "good-morning",
    ].flatMap((id) => [
      [id, BODIES.male, FIGURES.male] as [string, Body, Figure],
      [id, BODIES.female, FIGURES.female] as [string, Body, Figure],
    ]);
    cases.push(["back-squat", shaped, FIGURES.male], ["bench-press", shaped, FIGURES.male]);
    for (const [id, B, F] of cases) {
      const p = perform(id, B, F);
      const skin = pointsOf(F, /torso|clav|neck|head|thigh|shin/);
      let near = Infinity;
      for (let i = 0; i < 24; i++) {
        const J = p.moment((i / 24) * p.rep).J;
        const out = skinAt(p, (i / 24) * p.rep);
        for (const v of skin)
          if (Math.abs(out[v * 3 + 2]!) < 0.4) near = Math.min(near, Math.hypot(out[v * 3]! - J.bar![0], out[v * 3 + 1]! - J.bar![1]));
      }
      expect(near, `${id} ${B.hair ? "female" : "male"}`).toBeGreaterThan(BAR);
      if (id === "back-squat") expect(near, "the bar touches the back").toBeLessThan(BAR + 0.015);
    }
  });

  it("closes the hands round a bar, a handle or a rail, and lays them flat on the floor", () => {
    const hands = (id: string) => perform(id, BODIES.male, FIGURES.male).hands;
    for (const id of ["back-squat", "lat-pulldown", "pull-up", "db-bench-press", "dip"])
      expect(hands(id).shut, id).toEqual({ L: true, R: true });
    for (const id of ["push-up", "plank", "burpee"]) {
      expect(hands(id).shut, id).toEqual({ L: false, R: false });
      expect(hands(id).flat, id).toEqual({ L: true, R: true });
    }
    expect(hands("wall-sit")).toMatchObject({ shut: { L: false, R: false }, flat: { L: false, R: false } });
  });

  it("holds the elbows up in front of the bar in a front squat", () => {
    const p = perform("front-squat", BODIES.male, FIGURES.male);
    for (const d of [0, 0.5, 1]) {
      const { J } = p.posed(d);
      expect(J.elbowR[0]).toBeGreaterThan(J.bar![0] + 0.05);
    }
  });
});

describe("the feet", () => {
  it("never go through the floor, whatever the exercise", () => {
    for (const e of EXERCISES) {
      const m = motionFor(e.id);
      if (m.roll) continue;
      const planted = plantFeet(m, e.id, BODIES.male, FIGURES.male);
      for (const d of samples(m, 4)) {
        const J = jointsAt(planted, BODIES.male, d);
        for (const s of ["L", "R"]) expect(at(J, `ankle${s}`)[1], `${e.id} ${s} at ${d}`).toBeGreaterThan(-0.01);
        // raising a heel never stretches the leg
        for (const s of ["L", "R"])
          expect(len(sub(at(J, `ankle${s}`), at(J, `hip${s}`))), e.id).toBeLessThan(BODIES.male.thigh + BODIES.male.shin + 0.03);
      }
    }
  });

  it("bend at the toes in a push-up and a lunge, and lie flat behind a kneeling lifter", () => {
    for (const [id, d] of [
      ["push-up", 0.5],
      ["split-squat", 0.5],
      ["cable-crunch", 0.5],
      ["bear-crawl", 0.5],
    ] as const)
      for (const key of KEYS) {
        const F = FIGURES[key];
        const p = perform(id, BODIES[key], F);
        const out = new Float32Array(F.n * 3);
        p.skin(p.posed(d), out);
        const low = Math.min(
          ...pointsOf(F, /foot/).map(
            (i) => placeVec([out[i * 3]!, out[i * 3 + 1]!, out[i * 3 + 2]!], 0, p.place.lift, p.place.shiftZ, 0)[1],
          ),
        );
        expect(low, `${id} ${key}`).toBeGreaterThan(-0.02);
        expect(low, `${id} ${key}`).toBeLessThan(0.04);
      }
    const kneeling = perform("cable-crunch", BODIES.male, FIGURES.male).posed(0.5).J;
    expect(kneeling.toeL[0]).toBeLessThan(kneeling.ankleL[0] - 0.1);
    // up on its toes, knees off the floor
    const bear = perform("bear-crawl", BODIES.male, FIGURES.male).posed(0.5).J;
    expect(bear.toeL[1]).toBeLessThan(bear.ankleL[1]);
  });
});

describe("burpees and the floor", () => {
  // Melvin, 2026-12-30: "fix the knees dipping into the floor on burpees". They went 6 cm under as the feet jumped back.
  const BURPEES = EXERCISES.map((e) => e.id).filter((id) => /burpee|sprawl|squat-thrust|plank-to-squat|devil-press/.test(id));
  for (const key of KEYS)
    it(`${key}: the knees stay off the floor while the feet jump back and in, in every kind of burpee`, () => {
      expect(BURPEES.length).toBeGreaterThan(10);
      const F = FIGURES[key];
      const legs = pointsOf(F, /thigh|shin/);
      for (const id of BURPEES) {
        const p = perform(id, BODIES[key], F);
        const out = new Float32Array(F.n * 3);
        for (const d of samples(p.motion, 40)) {
          p.skin(p.posed(d), out);
          expect(Math.min(...legs.map((i) => out[i * 3 + 1]!)), `${id} at ${d}`).toBeGreaterThan(-0.012);
        }
      }
    });

  it("leave the hands where they're planted, on the floor and never in it, as the demo plays", () => {
    for (const key of KEYS) {
      const F = FIGURES[key];
      const fingers = pointsOf(F, /hand/);
      const out = new Float32Array(F.n * 3);
      for (const id of ["burpee", "half-burpee", "kb-burpee-deadlift", "burpee-pull-up"]) {
        const p = perform(id, BODIES[key], F);
        for (let i = 0; i < 120; i++) {
          const m = p.moment((i / 120) * p.rep);
          const [x, y] = p.posed(m.d).J.handR;
          if (y < 0.035) expect(Math.hypot(m.J.handR[0] - x, m.J.handR[1] - y), `${id} hand at ${m.d}`).toBeLessThan(0.004);
          p.skin(m, out);
          expect(Math.min(...fingers.map((k) => out[k * 3 + 1]!)), `${id} fingers at ${m.d}`).toBeGreaterThan(-0.008);
        }
      }
    }
  });

  it("keep the feet planted in a plank the feet only jump through", () => {
    const { J } = perform("lateral-burpee", BODIES.male, FIGURES.male).posed(0.2);
    expect(J.ankleL[1]).toBeGreaterThan(0.13);
  });
});

describe("knees, thighs and heads on the floor", () => {
  // Melvin, 2026-12-30: thighs went 5 to 6 cm under on the kneeling moves, the head 5 cm on a handstand push-up
  const MOVES = ["knee-push-up", "knee-plank", "stretch:cobra", "handstand-push-up", "superman", "glute-bridge", "band-leg-curl"];
  for (const key of KEYS)
    it(`${key}: rest on it, never in it`, () => {
      const F = FIGURES[key];
      const skin = pointsOf(F, /thigh|shin|head|torso/);
      const out = new Float32Array(F.n * 3);
      for (const id of MOVES) {
        const p = perform(id, BODIES[key], F);
        for (const d of samples(p.motion, 24)) {
          p.skin(p.posed(d), out);
          expect(Math.min(...skin.map((i) => out[i * 3 + 1]!)), `${id} at ${d}`).toBeGreaterThan(-0.015);
        }
      }
    });

  it("still bring the head right down to the floor at the bottom of a handstand push-up", () => {
    for (const key of KEYS) {
      const F = FIGURES[key];
      const p = perform("handstand-push-up", BODIES[key], F);
      const out = new Float32Array(F.n * 3);
      p.skin(p.posed(1), out);
      expect(Math.min(...pointsOf(F, /head/).map((i) => out[i * 3 + 1]!))).toBeLessThan(0.03);
    }
  });

  it("keep the knees in one place through a knee push-up", () => {
    const { motion } = perform("knee-push-up", BODIES.male, FIGURES.male);
    const knees = samples(motion, 12).map((d) => jointsAt(motion, BODIES.male, d).kneeR);
    for (const k of knees) expect(Math.hypot(k[0] - knees[0]![0], k[1] - knees[0]![1])).toBeLessThan(0.01);
  });
});

describe("climbers, archers, the hindu push-up, nordics, pigeon and the World's Greatest stretch", () => {
  // Melvin, 2026-12-31: the last moves whose skin went 2.5 to 3.5 cm into the floor for a moment of the rep
  const CLIMBERS = [
    "mountain-climber",
    "plank-knee-to-elbow",
    "cross-body-mountain-climber",
    "slow-mountain-climber",
    "spiderman-plank",
    "slider-mountain-climber",
  ];
  const MOVES = [
    ...CLIMBERS,
    "hindu-push-up",
    "archer-push-up",
    "ring-archer-push-up",
    "typewriter-push-up",
    "nordic-curl",
    "band-assisted-nordic",
    "reverse-nordic",
    "stretch:worlds-greatest",
    "stretch:pigeon",
  ];
  for (const key of KEYS)
    for (const id of MOVES)
      it(`${key}: ${id} keeps its skin out of the floor, as it plays`, () => {
        const p = perform(id, BODIES[key], FIGURES[key]);
        for (let i = 0; i < 40; i++) {
          const out = skinAt(p, (i / 40) * p.rep, true);
          let low = 0;
          for (let k = 1; k < out.length; k += 3) low = Math.min(low, out[k]!);
          expect(low, `${id} at ${i} of 40`).toBeGreaterThan(-0.01);
        }
      });

  it("a climber drives one knee up under the chest, toes just off the floor, while the other leg is long behind", () => {
    for (const key of KEYS)
      for (const id of CLIMBERS) {
        const B = BODIES[key];
        const p = perform(id, B, FIGURES[key]);
        // its picture is taken here too, not as the knees pass
        expect(p.motion.still, id).toBe(0);
        const { J } = p.posed(0);
        expect(J.kneeR[0], id).toBeGreaterThan(J.hipR[0] + 0.3);
        expect(J.ankleR[1], id).toBeLessThan(J.kneeR[1]);
        expect(len(sub(J.ankleL, J.hipL)), id).toBeGreaterThan((B.thigh + B.shin) * 0.96);
      }
  });

  it("an archer push-up keeps the far arm straight and the chest over the other hand", () => {
    for (const key of KEYS) {
      const B = BODIES[key];
      const { J } = perform("archer-push-up", B, FIGURES[key]).posed(0.5);
      expect(len(sub(J.shR, J.handR))).toBeGreaterThan((B.upper + B.fore) * 0.95);
      expect(Math.abs(J.shL[2] - J.handL[2])).toBeLessThan(0.1);
    }
  });

  it("a reverse Nordic leans back from the knees with the hips straight, where a Nordic curl leans forward", () => {
    for (const key of KEYS) {
      const { J } = perform("reverse-nordic", BODIES[key], FIGURES[key]).posed(1);
      expect(J.shC[0]).toBeLessThan(J.hipC[0] - 0.2);
      expect(J.hipC[0]).toBeLessThan(J.kneeR[0] - 0.2);
      const thigh = (J.hipC[0] - J.kneeR[0]) / (J.hipC[1] - J.kneeR[1]);
      expect((J.shC[0] - J.hipC[0]) / (J.shC[1] - J.hipC[1])).toBeCloseTo(thigh, 1);
      expect(perform("nordic-curl", BODIES[key], FIGURES[key]).posed(1).J.shC[0]).toBeGreaterThan(0.2);
    }
  });

  it("the band in a band-assisted nordic comes from overhead to the chest, leaving the hands free to catch the floor", () => {
    const p = perform("band-assisted-nordic", BODIES.male, FIGURES.male);
    const bands = (p.motion.props?.(BODIES.male) ?? []).filter((q) => q.kind === "band" || q.kind === "cable");
    expect(bands).toHaveLength(1);
    expect(bands[0]).toMatchObject({ kind: "band", through: [[expect.any(Number), 2.1, 0], "upperBack"] });
    expect(p.hands.shut).toEqual({ L: false, R: false });
  });
});

describe("the muscles and the lifter's own shape", () => {
  it("paints every muscle on both bodies, the same on the left and the right", () => {
    for (const key of KEYS) {
      const F = FIGURES[key];
      const w = new Float32Array(F.n);
      const which = new Int8Array(F.n);
      const edge = new Float32Array(F.n);
      for (const m of MUSCLES) {
        figureMuscles(F, { [m]: 1 }, w, which, edge);
        const on = [...w.keys()].filter((i) => w[i]! > 0.4);
        expect(on.length, `${key} ${m}`).toBeGreaterThan(8);
        for (const i of on) expect(REGIONS[which[i]!]!.id).toBe(m);
        const right = on.filter((i) => F.rest[i * 3 + 2]! > 0.005).length;
        const left = on.filter((i) => F.rest[i * 3 + 2]! < -0.005).length;
        expect(Math.abs(right - left), `${key} ${m}`).toBeLessThanOrEqual(Math.max(3, right * 0.12));
        expect(edge.every((x) => x >= 0 && x <= 1)).toBe(true);
      }
    }
  });

  it("is wider for a heavier lifter and narrower for a lighter one, at the same height", () => {
    const F = FIGURES.male;
    const waist = pointsOf(F, /torso/).filter((i) => Math.abs(F.rest[i * 3 + 1]! - (F.joints.thigh_r![1] + 0.18)) < 0.04);
    const size = (B: Body) => {
      const p = perform(null, B, F);
      const out = new Float32Array(F.n * 3);
      p.skin(p.posed(0), out);
      const x = waist.map((i) => out[i * 3]!);
      return { deep: Math.max(...x) - Math.min(...x), head: p.posed(0).J.head[1] };
    };
    const plain = size(BODIES.male);
    const heavy = size(shapeBody("male", { heightCm: 176, weightKg: 115, bodyFat: 34 }));
    const light = size(shapeBody("male", { heightCm: 176, weightKg: 58 }));
    expect(heavy.deep).toBeGreaterThan(plain.deep * 1.1);
    expect(light.deep).toBeLessThan(plain.deep * 0.97);
    expect(heavy.head).toBeCloseTo(plain.head, 3);
  });
});
