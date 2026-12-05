import { describe, expect, it } from "vitest";

import { EXERCISES } from "../exercises";
import { MUSCLES } from "../types";
import {
  bounds,
  evalPart,
  jointsAt,
  partIndices,
  PARTS,
  partWeights,
  placement,
  placeVec,
  REGIONS,
  SKEL_MAX,
  skeletonSegments,
} from "./mesh";
import { missingMotions, motionFor, targetsFor } from "./motions";
import {
  bandPath,
  bandRibbon,
  bellAxis,
  BODIES,
  cycleLength,
  ik,
  interp,
  kbFrame,
  len,
  sample,
  solve,
  sub,
  V,
  type BandProp,
  type BodyKey,
  type Vec,
} from "./rig";

const BODY_KEYS: BodyKey[] = ["male", "female"];
const PHASES = [0, 0.25, 0.5, 0.75, 1];
const JOINTS = [
  "hipC",
  "shC",
  "neck",
  "head",
  "hipL",
  "kneeL",
  "ankleL",
  "shL",
  "elbowL",
  "handL",
  "hipR",
  "kneeR",
  "ankleR",
  "shR",
  "elbowR",
  "handR",
] as const;

describe("exercise demos", () => {
  it("has a motion for every exercise in the library", () => {
    expect(missingMotions()).toEqual([]);
  });

  it("paints every app muscle somewhere on the body", () => {
    for (const m of MUSCLES)
      expect(
        REGIONS.some((r) => r.id === m),
        m,
      ).toBe(true);
  });

  it("lights primary muscles fully and secondary ones at half", () => {
    const t = targetsFor("back-squat");
    expect(t.quads).toBe(1);
    expect(t.glutes).toBe(1);
    expect(t.adductors).toBe(0.5);
    expect(targetsFor(null)).toEqual({});
    expect(targetsFor("anything", { chest: 0.7 })).toEqual({ chest: 0.7 });
  });

  for (const e of EXERCISES) {
    it(`${e.id}: limbs reach their targets on both bodies and nothing goes through the floor`, () => {
      const m = motionFor(e.id);
      expect(cycleLength(m.phases)).toBeGreaterThan(0.5);
      for (const bk of BODY_KEYS) {
        const B = BODIES[bk];
        const pl = placement(m, B);
        // Every phase's start, middle and end too, so multi-step moves (burpees, the get-up) are checked all the way.
        const ds = [...new Set([...PHASES, ...m.phases.flatMap(([, a, b]) => [a, (a + b) / 2, b])])];
        for (const d of ds) {
          const pose = m.pose(B, d);
          const J = jointsAt(m, B, d) as unknown as Record<string, Vec>;
          for (const k of JOINTS) for (const v of J[k]) expect(Number.isFinite(v), `${bk} ${k} at ${d}`).toBe(true);
          // the torso keeps its length
          expect(Math.abs(len(sub(pose.sh, pose.hip)) - B.torso), `${bk} torso at ${d}`).toBeLessThan(0.02);
          for (const s of ["L", "R"]) {
            // hands and feet get to where the pose puts them (within 3 cm): grips stay on the bar
            expect(len(sub(J["hand" + s], J["sh" + s])), `${bk} ${s} arm at ${d}`).toBeLessThan(B.upper + B.fore + 0.03);
            expect(len(sub(J["ankle" + s], J["hip" + s])), `${bk} ${s} leg at ${d}`).toBeLessThan(B.thigh + B.shin + 0.03);
            expect(Math.abs(len(sub(J["elbow" + s], J["sh" + s])) - B.upper), `${bk} ${s} upper arm at ${d}`).toBeLessThan(0.005);
            expect(Math.abs(len(sub(J["knee" + s], J["hip" + s])) - B.thigh), `${bk} ${s} thigh at ${d}`).toBeLessThan(0.005);
          }
          for (const k of JOINTS) {
            const p = placeVec(J[k], pl.roll(d), pl.lift, pl.shiftZ);
            expect(p[1], `${bk} ${k} at ${d} is under the floor`).toBeGreaterThan(-0.03);
          }
        }
      }
    });
  }

  it("builds the mesh, the muscle paint and the skeleton for a pose", () => {
    const B = BODIES.female;
    const m = motionFor("deadlift");
    const J = jointsAt(m, B, 0.5);
    let painted = 0;
    for (const P of PARTS) {
      const pos = new Float32Array(P.NT * P.M * 3),
        meta = new Float32Array(P.NT * P.M * 2),
        w = new Float32Array(P.NT * P.M);
      evalPart(P, J, B, pos, meta);
      expect(pos.every(Number.isFinite), P.name).toBe(true);
      partWeights(P, meta, targetsFor("deadlift"), w);
      painted += w.filter((x) => x > 0.5).length;
    }
    expect(painted).toBeGreaterThan(100);
    const n = skeletonSegments(J, B, new Float32Array(SKEL_MAX * 6));
    expect(n).toBeGreaterThan(100);
    expect(n).toBeLessThanOrEqual(SKEL_MAX);
  });

  it("sits the head on the neck so the torso tip overlaps the chin", () => {
    for (const bk of BODY_KEYS) {
      const B = BODIES[bk];
      const J = jointsAt(motionFor("bench-press"), B, 0);
      const up = J.headDir;
      // South pole of the head ellipsoid should sit at or below the neck joint (into the neck).
      const headBottom = [J.head[0] - up[0] * B.head[1], J.head[1] - up[1] * B.head[1], J.head[2] - up[2] * B.head[1]] as Vec;
      const along = (headBottom[0] - J.neck[0]) * up[0] + (headBottom[1] - J.neck[1]) * up[1] + (headBottom[2] - J.neck[2]) * up[2];
      expect(along, bk).toBeLessThan(0.005);
      const torso = PARTS.find((p) => p.name === "torso")!;
      const pos = new Float32Array(torso.NT * torso.M * 3);
      evalPart(torso, J, B, pos);
      const bone = sub(J.shC, J.hipC);
      const bl = len(bone) || 1;
      const u = [bone[0] / bl, bone[1] / bl, bone[2] / bl] as Vec;
      let maxAlong = -1e9,
        minAlong = 1e9;
      for (let i = 0; i < torso.NT * torso.M; i++) {
        const dx = pos[i * 3]! - J.hipC[0],
          dy = pos[i * 3 + 1]! - J.hipC[1],
          dz = pos[i * 3 + 2]! - J.hipC[2];
        const a = dx * u[0] + dy * u[1] + dz * u[2];
        maxAlong = Math.max(maxAlong, a);
        minAlong = Math.min(minAlong, a);
      }
      const headBottomAlong = (headBottom[0] - J.hipC[0]) * u[0] + (headBottom[1] - J.hipC[1]) * u[1] + (headBottom[2] - J.hipC[2]) * u[2];
      expect(maxAlong - headBottomAlong, bk).toBeGreaterThan(0.01);
      // Barbie crotch: closed at the hip plane, no stump hanging below the hips.
      expect(minAlong, bk).toBeGreaterThan(-0.06 * bl);
    }
  });

  // Melvin, 2026-12-01: neck was a thick stump into the head; keep a slender cylinder above a trap shelf.
  it("keeps a slender neck above the trap shelf", () => {
    for (const bk of BODY_KEYS) {
      const B = BODIES[bk];
      const trap = (interp(B.torsoSide, 0.92, 1) + interp(B.torsoSide, 0.92, 2)) / 2;
      const neck = (interp(B.torsoSide, 1.16, 1) + interp(B.torsoSide, 1.16, 2)) / 2;
      expect(neck, bk).toBeLessThan(0.045);
      expect(neck / trap, bk).toBeLessThan(0.4);
      expect(B.neck, bk).toBeGreaterThanOrEqual(0.1);
    }
  });

  it("samples torso mesh rings across the neck rather than bridging shoulders straight to the head", () => {
    const torso = PARTS.find((p) => p.name === "torso")!;
    for (const bk of BODY_KEYS) {
      const B = BODIES[bk];
      const J = jointsAt(motionFor(null), B, 0);
      const pos = new Float32Array(torso.NT * torso.M * 3);
      const meta = new Float32Array(torso.NT * torso.M * 2);
      evalPart(torso, J, B, pos, meta);
      let neckRings = 0;
      for (let i = 0; i < torso.NT; i++) {
        const t = meta[i * torso.M * 2]!;
        if (t >= 1.04 && t <= 1.22) neckRings++;
      }
      expect(neckRings, bk).toBeGreaterThanOrEqual(4);
    }
  });

  it("winds every body part outward on both left and right sides", () => {
    const B = BODIES.female;
    const J = jointsAt(motionFor(null), B, 0);
    for (const P of PARTS) {
      const pos = new Float32Array(P.NT * P.M * 3);
      evalPart(P, J, B, pos);
      const n = P.NT * P.M;
      let cx = 0,
        cy = 0,
        cz = 0;
      for (let i = 0; i < n; i++) {
        cx += pos[i * 3]!;
        cy += pos[i * 3 + 1]!;
        cz += pos[i * 3 + 2]!;
      }
      cx /= n;
      cy /= n;
      cz /= n;
      const { tris } = partIndices(P);
      let vol6 = 0;
      for (let i = 0; i < tris.length; i += 3) {
        const a = tris[i]! * 3,
          b = tris[i + 1]! * 3,
          c = tris[i + 2]! * 3;
        const ax = pos[a]! - cx,
          ay = pos[a + 1]! - cy,
          az = pos[a + 2]! - cz;
        const bx = pos[b]! - cx,
          by = pos[b + 1]! - cy,
          bz = pos[b + 2]! - cz;
        const dx = pos[c]! - cx,
          dy = pos[c + 1]! - cy,
          dz = pos[c + 2]! - cz;
        vol6 += ax * (by * dz - bz * dy) + ay * (bz * dx - bx * dz) + az * (bx * dy - by * dx);
      }
      expect(vol6, P.name).toBeGreaterThan(0);
    }
  });

  it("frames the whole figure, including rolled side planks", () => {
    for (const id of ["back-squat", "bench-press", "side-plank", "pull-up"]) {
      const m = motionFor(id);
      const b = bounds(m, BODIES.male, placement(m, BODIES.male));
      expect(b.size, id).toBeGreaterThan(1.1);
      expect(b.size, id).toBeLessThan(3);
    }
  });

  it("samples tempo phases with eased values and wraps around", () => {
    const m = motionFor("back-squat");
    const total = cycleLength(m.phases);
    expect(sample(m.phases, 0).d).toBe(0);
    expect(sample(m.phases, total + 0.1).d).toBeCloseTo(sample(m.phases, 0.1).d);
    const bottom = sample(m.phases, 0.6 + 1.8 + 0.1);
    expect(bottom.d).toBe(1);
  });

  it("solves a two-bone chain to exact bone lengths", () => {
    const k = ik(V(0, 1), V(0.3, 0.2), 0.45, 0.45, V(1, 0, 0));
    expect(len(sub(k, V(0, 1)))).toBeCloseTo(0.45);
    expect(len(sub(k, V(0.3, 0.2)))).toBeCloseTo(0.45);
    expect(k[0]).toBeGreaterThan(0.15); // bends towards the pole
  });

  it("gives male and female figures the same motion with their own proportions", () => {
    const m = motionFor("overhead-press");
    const a = solve(m.pose(BODIES.male, 0), BODIES.male, { stance: 0.13, grip: 0.27 });
    const b = solve(m.pose(BODIES.female, 0), BODIES.female, { stance: 0.13, grip: 0.27 });
    expect(a.head[1]).toBeGreaterThan(b.head[1]);
    expect(a.handR[1]).toBeGreaterThan(a.head[1]); // locked out overhead on both
    expect(b.handR[1]).toBeGreaterThan(b.head[1]);
  });
  it("keeps behind-the-neck and behind-the-back bars behind the body", () => {
    for (const bk of BODY_KEYS) {
      const B = BODIES[bk];
      for (let d = 0; d <= 1; d += 0.05) {
        // behind-the-neck press: below the top of the head, the bar passes behind it (Melvin, 2026-11-12)
        const J = jointsAt(motionFor("behind-neck-press"), B, d);
        if (J.bar![1] < J.head[1] + B.head[1]) expect(J.bar![0], `${bk} press at ${d}`).toBeLessThan(J.head[0] - B.head[0]);
        const F = jointsAt(motionFor("overhead-press"), B, d);
        if (F.bar![1] < F.head[1]) expect(F.bar![0], `${bk} front press at ${d}`).toBeGreaterThan(F.head[0]);
        for (const id of ["behind-back-shrug", "behind-back-wrist-curl"]) {
          const K = jointsAt(motionFor(id), B, d);
          expect(K.bar![0], `${bk} ${id} at ${d}`).toBeLessThan(K.hipC[0] - 0.12);
        }
        const C = jointsAt(motionFor("behind-body-cable-curl"), B, d);
        expect(C.elbowR[0], `${bk} cable curl elbow at ${d}`).toBeLessThan(C.shC[0] - 0.05);
      }
    }
  });
  it("draws the bar on barbell carries, in the right place", () => {
    for (const bk of BODY_KEYS) {
      const B = BODIES[bk];
      for (const d of [0, 0.25, 0.5, 0.75]) {
        // Bar-in-elbows carry: the bar sits in the crook of the elbows, in front of the body (Melvin, 2026-11-12)
        const Z = jointsAt(motionFor("zercher-carry"), B, d);
        expect(Z.bar, `${bk} zercher at ${d}`).toBeDefined();
        expect(Math.hypot(Z.bar![0] - Z.elbowR[0], Z.bar![1] - Z.elbowR[1]), `${bk} zercher bar to elbow`).toBeLessThan(0.08);
        expect(Z.bar![0]).toBeGreaterThan(Z.shC[0] + 0.05);
        expect(Z.handR[1]).toBeGreaterThan(Z.elbowR[1]);
        const O = jointsAt(motionFor("overhead-barbell-carry"), B, d);
        expect(O.bar![1], `${bk} overhead carry`).toBeGreaterThan(O.head[1]);
        const F = jointsAt(motionFor("front-rack-barbell-carry"), B, d);
        expect(F.bar![0], `${bk} front rack carry`).toBeGreaterThan(F.shC[0]);
      }
    }
  });
  it("keeps the female figure's hips and glutes in athletic proportion", () => {
    const F = BODIES.female,
      M = BODIES.male;
    const widest = (tab: number[][], from: number, to: number) =>
      Math.max(...tab.filter((r) => r[0]! >= from && r[0]! <= to).map((r) => r[1]!));
    const glutes = (B: typeof F) => Math.max(...B.torsoSide.filter((r) => r[0]! <= 0.2).map((r) => r[2]!));
    // hips no wider than the chest and shoulders (Melvin, 2026-11-11: the glutes were too big)
    expect(widest(F.torsoFront, -0.12, 0.2)).toBeLessThanOrEqual(widest(F.torsoFront, 0.7, 1));
    // glutes stick out no further, for her size, than the male figure's
    expect(glutes(F) / F.s).toBeLessThanOrEqual(glutes(M));
    // the hip joints sit no wider apart than the male figure's
    expect(F.hipW).toBeLessThanOrEqual(M.hipW);
  });
  it("holds every dumbbell square to the forearm, turned the way the lift is gripped", () => {
    // Melvin, 2026-12-03: the rear delt fly, the one-arm row and others held theirs a quarter turn off
    const dot = (a: Vec, b: Vec) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const axisAt = (id: string, B: (typeof BODIES)[BodyKey], d: number) => {
      const m = motionFor(id);
      const J = jointsAt(m, B, d);
      const fore = sub(J.handR, J.elbowR);
      return { a: bellAxis(m.bells, J.elbowR, J.handR), fore: fore.map((v) => v / len(fore)) as Vec };
    };
    for (const key of BODY_KEYS) {
      const B = BODIES[key];
      for (const e of EXERCISES) {
        const m = motionFor(e.id);
        if (m.load !== "dumbbell" || m.hold === "centre" || m.hold === "feet") continue;
        for (const d of [0, 0.1, 0.25, 0.5, 0.75, 0.9, 1]) {
          const { a, fore } = axisAt(e.id, B, d);
          expect(len(a), e.id).toBeCloseTo(1, 6);
          expect(Math.abs(dot(a, fore)), e.id).toBeLessThan(1e-6);
        }
      }
      const main = (id: string, d: number) => {
        const { a } = axisAt(id, B, d);
        return ["x", "y", "z"][[0, 1, 2].reduce((i, j) => (Math.abs(a[j]!) > Math.abs(a[i]!) ? j : i), 0)];
      };
      // at the sides and in a one-arm row, palms in: front to back
      for (const id of ["farmers-carry", "db-split-squat", "shrug", "db-suitcase-carry", "db-row", "db-bent-over-row", "db-squat"])
        for (const d of PHASES) expect(main(id, d), id).toBe("x");
      // lateral raises: front to back at the bottom and with the arms out; front raises: side to side the whole way
      for (const d of [0, 1]) expect(main("lateral-raise", d)).toBe("x");
      for (const d of [0, 1]) expect(main("db-front-raise", d)).toBe("z");
      // chest flys palms facing, presses side to side, neutral presses front to back
      for (const d of [0, 1]) expect(main("db-fly", d)).toBe("x");
      for (const d of PHASES) expect(main("db-bench-press", d)).toBe("z");
      for (const d of PHASES) expect(main("db-neutral-press", d)).toBe("x");
      // hammer curl: front to back hanging, upright with the forearm level; a plain curl stays side to side
      expect(main("hammer-curl", 0)).toBe("x");
      expect(main("hammer-curl", 0.5)).toBe("y");
      for (const d of PHASES) expect(main("db-curl", d)).toBe("z");
      // front raises go straight ahead, lateral raises straight out to the side
      for (const id of ["db-front-raise", "barbell-front-raise", "cable-front-raise"]) {
        const top = jointsAt(motionFor(id), B, 1);
        expect(top.handR[0] - top.shR[0], id).toBeGreaterThan(0.4);
        expect(Math.abs(top.handR[2] - top.shR[2]), id).toBeLessThan(0.1);
      }
      expect(jointsAt(motionFor("barbell-front-raise"), B, 1).bar, "a barbell to see").toBeDefined();
      const lat = jointsAt(motionFor("lateral-raise"), B, 1);
      expect(lat.handR[2] - lat.shR[2]).toBeGreaterThan(0.4);
      // dumbbells at the sides, never pressed to the hips, and "overhead" means overhead
      for (const id of ["walking-lunge", "db-squat", "db-suitcase-squat"]) {
        const J = jointsAt(motionFor(id), B, 0);
        expect(J.shR[1] - J.handR[1], id).toBeGreaterThan(0.45);
      }
      for (const id of ["db-overhead-lunge", "db-overhead-squat-single"]) {
        const J = jointsAt(motionFor(id), B, 0.5);
        expect(motionFor(id).hold, id).toBe("R");
        expect(J.handR[1] - J.shR[1], id).toBeGreaterThan(0.45);
      }
      // incline raises lie chest down on the bench, arms hanging to start
      for (const id of ["db-reverse-fly-incline", "incline-t-raise", "incline-y-raise", "db-y-raise"]) {
        const J = jointsAt(motionFor(id), B, 0);
        expect(J.shC[0] - J.hipC[0], id).toBeGreaterThan(0.3);
        expect(J.shR[1] - J.handR[1], id).toBeGreaterThan(0.4);
      }
      const y = jointsAt(motionFor("incline-y-raise"), B, 1);
      expect(y.handR[1] - y.shR[1], "the Y reaches up past the head").toBeGreaterThan(0.2);
      // the dumbbell leg curl lies face down with the dumbbell between the feet
      const curl = motionFor("db-lying-leg-curl");
      expect(curl.hold).toBe("feet");
      expect(curl.load).toBe("dumbbell");
      const lie = jointsAt(curl, B, 0);
      expect(Math.abs(lie.shC[1] - lie.hipC[1])).toBeLessThan(0.05);
      const curled = jointsAt(curl, B, 1);
      expect(curled.ankleR[1] - curled.kneeR[1]).toBeGreaterThan(0.3);
      // all three lying leg curls lie face down; the T raise turns thumbs up; lying extensions are palms facing
      for (const id of ["lying-leg-curl", "band-leg-curl"]) {
        const J = jointsAt(motionFor(id), B, 0);
        expect(J.shC[0] - J.hipC[0], id).toBeGreaterThan(Math.abs(J.shC[1] - J.hipC[1]));
      }
      expect(main("incline-t-raise", 0)).toBe("x");
      expect(main("incline-t-raise", 1)).toBe("y");
      // arms up, the handle along the body; lowered behind the head, upright
      expect(main("db-skull-crusher", 0)).toBe("x");
      expect(main("db-skull-crusher", 1)).toBe("y");
      // kettlebells: down in a goblet hold, in line with the arms at the top of a swing, beside the forearm when
      // pressed, above the fist bottoms up
      const kb = (id: string, d: number, right = true) => {
        const m = motionFor(id);
        return kbFrame(jointsAt(m, B, d), m.hold ?? "each", right, m.bells, m.bottomsUp);
      };
      for (const d of PHASES) expect(kb("kb-goblet-squat", d).bell[1]).toBeLessThan(-0.99);
      const swingTop = [0, 0.25, 0.5, 0.75, 1].map((d) => kb("kb-swing", d).bell).reduce((a, b) => (b[0] > a[0] ? b : a));
      expect(swingTop[0], "the bell out in front at the top of a swing").toBeGreaterThan(0.8);
      const pressed = jointsAt(motionFor("kb-press"), B, 0);
      const k = kbFrame(pressed, motionFor("kb-press").hold ?? "each", true);
      expect(k.bell[1], "never above a pressed fist").toBeLessThan(0);
      expect(motionFor("kb-bottoms-up-press").bottomsUp).toBe(true);
      for (const d of PHASES) {
        const f = kb("kb-bottoms-up-press", d);
        expect(f.bell[1]).toBeGreaterThan(0);
        expect(Math.abs(dot(f.bar, f.bell))).toBeLessThan(1e-6);
      }
      // bent-over rear delt fly: the handles in one line while the arms hang, upright with the arms out wide
      expect(motionFor("rear-delt-fly").bells).toBe("over");
      expect(main("rear-delt-fly", 0)).toBe("z");
      expect(main("rear-delt-fly", 1)).toBe("y");
    }
  });

  // The elbows used to swing forward and over the shoulders with the forearms pointing up, like a front raise
  // (Melvin, 2026-12-05: "the dumbbell upright row … looks wrong"). They lead: above the hands once the pull starts,
  // out wider than the shoulders, and about shoulder height at the top, never far in front of the chest.
  it("leads upright rows with the elbows, high and wide", () => {
    for (const key of BODY_KEYS) {
      const B = BODIES[key];
      for (const id of ["db-upright-row", "barbell-upright-row", "cable-upright-row", "band-upright-row"]) {
        const m = motionFor(id);
        for (const d of [0.25, 0.5, 0.75, 1]) {
          const J = jointsAt(m, B, d);
          for (const s of ["L", "R"] as const) {
            const elbow = J[`elbow${s}`];
            const hand = J[`hand${s}`];
            const sh = J[`sh${s}`];
            expect(elbow[1], `${id} ${key} ${d} elbow above hand`).toBeGreaterThan(hand[1]);
            expect(Math.abs(elbow[2]), `${id} ${key} ${d} elbow out wide`).toBeGreaterThan(Math.abs(sh[2]) + 0.05);
          }
        }
        const top = jointsAt(m, B, 1);
        expect(Math.abs(top.elbowR[1] - top.shR[1]), `${id} ${key} elbow at shoulder height`).toBeLessThan(0.08);
        expect(top.elbowR[0] - top.shR[0], `${id} ${key} elbow not out in front`).toBeLessThan(0.28);
      }
    }
  });
});

describe("bands", () => {
  // The renderer used to size each band's buffer from its anchors alone, so a band wrapped behind the back
  // (band chest press) wrote past the end on every frame and the figure never drew (2026-12-03). It now takes
  // the path's own size once; this keeps that to once per demo by holding every band's path length steady.
  it("keeps each band's path one length through the rep, longer than its anchors when wrapped", () => {
    const B = BODIES.male;
    let wrapped = 0;
    for (const e of EXERCISES) {
      const m = motionFor(e.id);
      const bands = (m.props?.(B) ?? []).filter((p): p is BandProp => p.kind === "band");
      for (const p of bands) {
        const sizes = new Set([0, 0.25, 0.5, 0.75, 1].map((d) => bandRibbon(bandPath(p, jointsAt(m, B, d)), 0.07).pos.length));
        expect(sizes.size, e.id).toBe(1);
        if (p.wrap === "back") {
          wrapped++;
          expect([...sizes][0]! / 3, e.id).toBeGreaterThan(Math.max(2, (p.through.length - 1) * 3 + 1));
        }
      }
    }
    expect(
      motionFor("band-chest-press")
        .props?.(B)
        .some((p) => p.kind === "band" && p.wrap === "back"),
    ).toBe(true);
    expect(wrapped).toBeGreaterThan(0);
  });
});
