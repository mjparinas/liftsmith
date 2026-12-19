import { describe, expect, it } from "vitest";

import { EXERCISES } from "../exercises";
import { alternatives } from "../generator";
import { PLATE_FILL } from "../plates";
import { jointsAt } from "./mesh";
import { motionFor } from "./motions";
import { BODIES, ropePoints, ropeTube, WALL_FILL, type RopeProp } from "./rig";

const B = BODIES.male;
const props = (id: string) => motionFor(id).props?.(B) ?? [];
const cables = (id: string) => props(id).filter((p) => p.kind === "cable");
const rails = (id: string) => props(id).filter((p) => p.kind === "rail");

/** Everything the demo draws for an exercise over one rep. */
function look(id: string): string {
  const m = motionFor(id);
  const frames = [0, 0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 0.875, 1].map((d) => jointsAt(m, B, d));
  return JSON.stringify([frames, m.props?.(B) ?? [], m.load, m.hold, m.phases, m.plates]);
}

describe("each exercise's own gear in the demo", () => {
  it("holds what the exercise uses", () => {
    expect(motionFor("db-pullover").load).toBe("dumbbell");
    expect(cables("db-pullover")).toHaveLength(0); // no pulley for a dumbbell
    expect(motionFor("cable-pullover").load).toBe("handle");
    expect(motionFor("med-ball-slam").load).toBe("ball");
    expect(motionFor("kb-goblet-squat").load).toBe("kettlebell");
    expect(motionFor("bodyweight-squat").load).toBe("none");
  });

  it("racks a bar on the back of a barbell lunge, behind the neck", () => {
    expect(motionFor("reverse-lunge").load).toBe("none");
    const m = motionFor("barbell-reverse-lunge");
    expect(m.load).toBe("barbell");
    for (const d of [0, 0.5, 1]) {
      const J = jointsAt(m, B, d);
      expect(J.bar![1]).toBeGreaterThan(J.shC[1] - 0.1);
      expect(J.bar![0]).toBeLessThan(J.neck[0]);
    }
  });

  it("draws bands from the feet, ring straps from overhead and Smith rails", () => {
    expect(cables("band-curl").map((c) => c.from)).toEqual(["ankleL", "ankleR"]);
    expect(motionFor("band-row").load).toBe("none"); // a band has no handle bar
    const straps = cables("ring-dip");
    expect(straps).toHaveLength(2);
    expect(cables("dip")).toHaveLength(0);
    expect(rails("smith-row")).toHaveLength(2);
    expect(rails("barbell-row")).toHaveLength(0);
  });
});

describe("the gear each exercise needs is drawn", () => {
  // Melvin, 2026-11-14: "Make sure exercises with walls have them, door frame exercises have a door frame,
  // kettle bells, dumbbells, barbells, cables, etc have what they say they do"
  function missing(id: string, needs: readonly string[]): string[] {
    const m = motionFor(id);
    const kinds = new Set(props(id).map((p) => p.kind));
    const has = (q: string) => needs.includes(q);
    const out: string[] = [];
    const bar = m.load === "barbell" || m.load === "ezbar" || m.load === "trapbar" || kinds.has("pole") || kinds.has("rail");
    if (has("dumbbells") && m.load !== "dumbbell" && !kinds.has("pole")) out.push("dumbbells");
    if (has("kettlebells") && m.load !== "kettlebell") out.push("kettlebells");
    if ((has("barbell") || has("ezBar") || has("trapBar")) && !bar) out.push("bar");
    if (has("medicineBall") && m.load !== "ball") out.push("ball");
    if (has("bands") && !kinds.has("cable") && !kinds.has("band")) out.push("band");
    if ((has("cable") || has("rings")) && !kinds.has("cable")) out.push("cable, band or straps");
    if ((has("pullupBar") || has("dipBars")) && !kinds.has("rail")) out.push("bar or dip bars");
    if ((has("bench") || has("inclineBench") || has("box") || has("sled")) && !kinds.has("box")) out.push("bench, box or sled");
    if (has("battleRopes") && !kinds.has("rope")) out.push("ropes");
    if (/(^|-)(wall|door)/.test(id) && !kinds.has("box")) out.push("wall or door");
    if (m.load === "dumbbell" && !has("dumbbells")) out.push("draws dumbbells it doesn't use");
    if (m.load === "kettlebell" && !has("kettlebells")) out.push("draws a kettlebell it doesn't use");
    if ((m.load === "barbell" || m.load === "ezbar" || m.load === "trapbar") && !["barbell", "ezBar", "trapBar", "smith"].some(has))
      out.push("draws a bar it doesn't use");
    if (has("ezBar") && m.load !== "ezbar") out.push("ez bar");
    if (m.load === "ezbar" && !has("ezBar")) out.push("draws an EZ bar it doesn't use");
    return out;
  }
  it("draws every weight, cable, band, bar, bench, box, wall and rope the exercise needs, and nothing it doesn't", () => {
    const wrong = EXERCISES.map((e) => [e.id, missing(e.id, e.needs)] as const).filter(([, m]) => m.length);
    expect(wrong).toEqual([]);
  });
  it("puts the top leg of a Copenhagen plank on the bench, the bottom leg under it", () => {
    for (const [id, contact] of [
      ["copenhagen-plank", "ankleR"],
      ["short-copenhagen-plank", "kneeR"],
    ] as const) {
      const m = motionFor(id);
      expect(m.roll?.(0), id).toBe(-90); // on its side, so the pose's z is height
      const [pad, ...legs] = props(id).filter((p) => p.kind === "box");
      expect(pad && legs.length, id).toBe(2);
      const padTop = pad!.kind === "box" ? pad!.at[2] + pad!.size[2] / 2 : 0;
      const padBottom = padTop - (pad!.kind === "box" ? pad!.size[2] : 0);
      const lows: number[] = [];
      for (const d of [0, 0.25, 0.5, 0.75, 1]) {
        const J = jointsAt(m, B, d) as unknown as Record<string, [number, number, number]>;
        const c = J[contact]!;
        // resting on the pad (a joint sits about 5 cm above what it rests on), and staying put over the rep
        expect(c[2] - padTop, `${id} ${d}`).toBeGreaterThan(0.02);
        expect(c[2] - padTop, `${id} ${d}`).toBeLessThan(0.09);
        expect(Math.abs(c[1] - (pad!.kind === "box" ? pad!.at[1] : 0)), `${id} ${d}`).toBeLessThan(0.16);
        expect(J.ankleL![2], `${id} ${d}`).toBeLessThan(padBottom); // the bottom leg passes under the pad
        lows.push(J.hipL![2]);
      }
      expect(lows[4]! - lows[0]!, id).toBeGreaterThan(0.15); // the hips lift from low into the line
    }
  });
  it("draws a landmine bar from the floor to the hands, and cables from a pulley", () => {
    for (const id of ["landmine-press", "landmine-row", "landmine-rotation", "landmine-squat", "t-bar-row"]) {
      const pole = props(id).find((p) => p.kind === "pole");
      expect(pole, id).toBeDefined();
      expect(motionFor(id).load, id).toBe("none");
    }
    for (const id of ["cable-rdl", "cable-goblet-squat", "cable-split-squat", "standing-cable-press", "cable-dead-bug"])
      expect(cables(id).length, id).toBeGreaterThan(0);
    expect(cables("cable-reverse-crunch").map((c) => c.kind === "cable" && c.to)).toEqual(["ankles"]);
    expect(motionFor("barbell-shrug").load).toBe("barbell");
    expect(motionFor("trap-bar-shrug").load).toBe("trapbar");
    expect(motionFor("seal-row").load).toBe("barbell");
    expect(motionFor("machine-row").load).toBe("handle");
  });

  it("draws a cambered EZ bar for every EZ-bar exercise, not a straight shaft", () => {
    const ids = EXERCISES.filter((e) => e.needs.includes("ezBar")).map((e) => e.id);
    expect(ids.length).toBeGreaterThan(5);
    for (const id of ids) {
      expect(motionFor(id).load, id).toBe("ezbar");
    }
    // Straight-bar cousins stay Olympic / short straight, not the cambered mesh.
    expect(motionFor("barbell-curl").load).toBe("barbell");
    expect(motionFor("wide-grip-barbell-curl").load).toBe("barbell");
  });

  it("keeps landmine hands on a narrow sleeve grip within arm reach", () => {
    for (const id of ["landmine-press", "landmine-chest-press", "landmine-row", "landmine-squat", "t-bar-row"]) {
      const m = motionFor(id);
      expect(m.grip, id).toBe(0.06);
      expect(
        props(id).some((p) => p.kind === "pole"),
        id,
      ).toBe(true);
      for (const d of [0, 0.5, 1]) {
        const J = jointsAt(m, B, d);
        const reach = B.upper + B.fore + 0.03;
        expect(Math.hypot(J.handL[0] - J.shL[0], J.handL[1] - J.shL[1], J.handL[2] - J.shL[2]), `${id} L at ${d}`).toBeLessThan(reach);
        expect(Math.hypot(J.handR[0] - J.shR[0], J.handR[1] - J.shR[1], J.handR[2] - J.shR[2]), `${id} R at ${d}`).toBeLessThan(reach);
      }
    }
  });

  // Melvin, 2026-12-18: T-bar row looked like a deadlift (level Olympic bar, hips driving the bar).
  // The bar pivots from the floor, the hips stay put, and the hands row up toward the stomach.
  it("rows the T-bar to the stomach without standing up like a deadlift", () => {
    const m = motionFor("t-bar-row");
    expect(props("t-bar-row").some((p) => p.kind === "pole")).toBe(true);
    expect(m.load).toBe("none");
    const hang = jointsAt(m, B, 0);
    const top = jointsAt(m, B, 1);
    expect(top.handR[1] - hang.handR[1]).toBeGreaterThan(0.15);
    expect(Math.abs(top.hipR[1] - hang.hipR[1])).toBeLessThan(0.04);
    expect(Math.abs(top.shR[1] - hang.shR[1])).toBeLessThan(0.04);
    // elbows bend: hands finish closer to the shoulders than they start
    const hangReach = Math.hypot(hang.handR[0] - hang.shR[0], hang.handR[1] - hang.shR[1], hang.handR[2] - hang.shR[2]);
    const topReach = Math.hypot(top.handR[0] - top.shR[0], top.handR[1] - top.shR[1], top.handR[2] - top.shR[2]);
    expect(hangReach - topReach).toBeGreaterThan(0.12);
  });

  // Melvin, 2026-12-18: elbows pinched inside the shoulders at the squeeze.
  it("keeps T-bar elbows back without pinching inside the shoulders", () => {
    const top = jointsAt(motionFor("t-bar-row"), B, 1);
    const upper = Math.hypot(top.elbowR[0] - top.shR[0], top.elbowR[1] - top.shR[1], top.elbowR[2] - top.shR[2]);
    const fore = Math.hypot(top.handR[0] - top.elbowR[0], top.handR[1] - top.elbowR[1], top.handR[2] - top.elbowR[2]);
    const span = Math.hypot(top.handR[0] - top.shR[0], top.handR[1] - top.shR[1], top.handR[2] - top.shR[2]);
    const bend = (Math.acos(Math.min(1, Math.max(-1, (upper * upper + fore * fore - span * span) / (2 * upper * fore)))) * 180) / Math.PI;
    expect(top.shR[0] - top.elbowR[0]).toBeGreaterThan(0.12); // elbows behind the shoulders
    expect(top.elbowR[1]).toBeLessThan(top.shR[1] - 0.04); // not up at the armpit
    expect(bend).toBeGreaterThan(75); // not pinched shut
    expect(bend).toBeLessThan(120);
  });

  // Melvin, 2026-12-18: T-bar rows straddle the bar — pivot behind the lifter, shaft up between
  // the legs, plates on the free end past the hands.
  it("straddles the T-bar between the feet", () => {
    const m = motionFor("t-bar-row");
    expect(m.stance ?? 0).toBeGreaterThanOrEqual(0.26);
    const hang = jointsAt(m, B, 0);
    // Feet wide either side of the midline; hands under the torso on the sleeve between them.
    expect(hang.ankleR[2]).toBeGreaterThan(0.28);
    expect(hang.ankleL[2]).toBeLessThan(-0.28);
    expect(Math.abs(hang.handR[2])).toBeLessThan(0.1);
    expect(hang.handR[0]).toBeLessThan(hang.ankleR[0]);
    expect(hang.handR[0]).toBeGreaterThan(hang.hipR[0] - 0.05);
    const pole = props("t-bar-row").find((p) => p.kind === "pole");
    expect(pole && pole.kind === "pole" && Array.isArray(pole.from)).toBe(true);
    if (pole && pole.kind === "pole" && Array.isArray(pole.from)) {
      expect(pole.from[0]).toBeLessThan(hang.hipR[0] - 0.8);
      expect(pole.sleeve).toBe("past");
    }
  });
});

describe("variations the name gives", () => {
  it("curls one arm at a time on an alternating curl", () => {
    const m = motionFor("db-alternating-curl");
    const rest = jointsAt(m, B, 0);
    const left = jointsAt(m, B, 0.25);
    const right = jointsAt(m, B, 0.75);
    expect(left.handL[1]).toBeGreaterThan(rest.handL[1] + 0.2);
    expect(left.handR[1]).toBeCloseTo(rest.handR[1], 2);
    expect(right.handR[1]).toBeGreaterThan(rest.handR[1] + 0.2);
    expect(right.handL[1]).toBeCloseTo(rest.handL[1], 2);
  });

  // Melvin, 2026-12-07: both arms curled straight up; should be one arm across the body.
  // Melvin, 2026-12-16: the elbow was pulled across the sternum and the joint bent sideways.
  it("curls one arm across the body on a cross-body hammer curl", () => {
    const bend = (J: ReturnType<typeof jointsAt>, side: "L" | "R") => {
      const sh = side === "L" ? J.shL : J.shR;
      const el = side === "L" ? J.elbowL : J.elbowR;
      const ha = side === "L" ? J.handL : J.handR;
      const ux = el[0] - sh[0],
        uy = el[1] - sh[1],
        uz = el[2] - sh[2];
      const fx = ha[0] - el[0],
        fy = ha[1] - el[1],
        fz = ha[2] - el[2];
      const hy = uz * fx - ux * fz;
      const hl = Math.hypot(uy * fz - uz * fy, hy, ux * fy - uy * fx) || 1;
      const ul = Math.hypot(ux, uy, uz) || 1;
      const fl = Math.hypot(fx, fy, fz) || 1;
      const ang = (Math.acos(Math.max(-1, Math.min(1, (-ux * fx - uy * fy - uz * fz) / (ul * fl)))) * 180) / Math.PI;
      return { own: el[2] * (side === "L" ? -1 : 1), ang, hingeY: Math.abs(hy) / hl, handInFront: ha[0] > el[0], handUp: ha[1] > el[1] };
    };
    for (const id of ["db-cross-body-curl", "pinwheel-curl"]) {
      const m = motionFor(id);
      const rest = jointsAt(m, B, 0);
      const left = jointsAt(m, B, 0.25);
      const right = jointsAt(m, B, 0.75);
      expect(left.handL[1], id).toBeGreaterThan(rest.handL[1] + 0.2);
      expect(left.handR[1], id).toBeCloseTo(rest.handR[1], 2);
      expect(left.handL[2], id).toBeGreaterThan(rest.handL[2] + 0.15); // across toward the right
      expect(right.handR[1], id).toBeGreaterThan(rest.handR[1] + 0.2);
      expect(right.handL[1], id).toBeCloseTo(rest.handL[1], 2);
      expect(right.handR[2], id).toBeLessThan(rest.handR[2] - 0.15); // across toward the left
      for (const body of [BODIES.male, BODIES.female]) {
        for (const d of [0.1, 0.2, 0.25, 0.4, 0.6, 0.75, 0.9]) {
          const side = d < 0.5 ? "L" : "R";
          const b = bend(jointsAt(m, body, d), side);
          // Elbow stays on the working side of the chest and flexes, it doesn't fold sideways.
          expect(b.own, `${id} ${side} at ${d}`).toBeGreaterThan(0.08);
          expect(b.hingeY, `${id} ${side} at ${d}`).toBeLessThan(0.45);
          if (d === 0.25 || d === 0.75) {
            expect(b.ang, `${id} ${side}`).toBeGreaterThan(45);
            expect(b.ang, `${id} ${side}`).toBeLessThan(110);
            expect(b.handInFront, `${id} ${side}`).toBe(true);
            expect(b.handUp, `${id} ${side}`).toBe(true);
          }
        }
      }
    }
  });

  it("lowers slowly on a negative and holds still on a hold", () => {
    expect(motionFor("negative-dip").phases.map((p) => p[3])).toContain("Lower · 4s");
    expect(motionFor("negative-pull-up").phases.map((p) => p[3])).toContain("Lower · 4s");
    const hold = motionFor("db-shrug-hold").phases.find((p) => p[3] === "Hold")!;
    expect(hold[1]).toBe(1);
    expect(hold[2]).toBe(1);
  });
});

describe("swaps look different", () => {
  // Melvin, 2026-11-12: "different exercises with the same animations". The swap sheet's top six
  // for every lift, counted where both draw exactly the same thing. A ratchet: lower it as moves get
  // their own motions, never raise it. What's left is mostly true twins (steady and interval cardio,
  // jump rope and battle rope styles) and close cousins still sharing a pose.
  const LOOK_ALIKES = 131;
  it(`leaves at most ${LOOK_ALIKES} look-alike swap pairs`, () => {
    const looks = new Map<string, string>();
    const of = (id: string) => looks.get(id) ?? (looks.set(id, look(id)), looks.get(id)!);
    const same = new Set<string>();
    for (const e of EXERCISES)
      for (const a of alternatives(e.id, null).slice(0, 6)) if (of(e.id) === of(a.id)) same.add([e.id, a.id].sort().join(" "));
    expect(same.size).toBeLessThanOrEqual(LOOK_ALIKES);
  });
});

describe("planks and crawls that move", () => {
  // Melvin, 2026-11-13: the sideways plank walk showed a forearm plank holding still.
  const at = (id: string, d: number) => jointsAt(motionFor(id), B, d);
  const ds = (id: string) => {
    const n = motionFor(id).phases.length;
    return Array.from({ length: n * 4 + 1 }, (_, i) => i / (n * 4));
  };

  it("walks the sideways plank on straight arms, hips level, out to one side and back", () => {
    const zs = ds("lateral-plank-walk").map((d) => at("lateral-plank-walk", d));
    const hipZ = zs.map((J) => J.hipC[2]);
    expect(Math.max(...hipZ) - Math.min(...hipZ)).toBeGreaterThan(0.3);
    expect(hipZ[0]).toBeCloseTo(hipZ[hipZ.length - 1]!, 5);
    const hipY = zs.map((J) => J.hipC[1]);
    expect(Math.max(...hipY) - Math.min(...hipY)).toBeLessThan(0.005);
    // on the hands, not the forearms: the elbows stay well off the floor
    for (const J of zs) expect(Math.min(J.elbowL[1], J.elbowR[1])).toBeGreaterThan(0.2);
    // the right hand and right foot step out together
    const q = at("lateral-plank-walk", 1 / 16);
    const s = at("lateral-plank-walk", 0);
    expect(q.handR[1]).toBeGreaterThan(s.handR[1] + 0.03);
    expect(q.ankleR[1]).toBeGreaterThan(s.ankleR[1] + 0.02);
    expect(q.handL[1]).toBeCloseTo(s.handL[1], 3);
  });

  it("moves the sideways bear crawl to the side and the backward one backwards", () => {
    const side = ds("lateral-bear-crawl").map((d) => at("lateral-bear-crawl", d).hipC[2]);
    expect(Math.max(...side) - Math.min(...side)).toBeGreaterThan(0.25);
    const back = ds("backward-bear-crawl").map((d) => at("backward-bear-crawl", d).hipC[0]);
    expect(back[0]! - Math.min(...back)).toBeGreaterThan(0.3);
    expect(look("bear-crawl")).not.toBe(look("lateral-bear-crawl"));
  });

  it("jumps the feet wide on plank jacks, taps shoulders, and goes forearms to hands on up-downs", () => {
    const j0 = at("plank-jack", 0),
      j1 = at("plank-jack", 1);
    expect(j1.ankleR[2] - j1.ankleL[2]).toBeGreaterThan(j0.ankleR[2] - j0.ankleL[2] + 0.5);
    const tap = at("plank-shoulder-tap", 0.25);
    expect(tap.handL[2]).toBeGreaterThan(0.05); // across to the right shoulder
    expect(tap.handL[1]).toBeGreaterThan(0.2);
    const down = at("plank-up-down", 0),
      up = at("plank-up-down", 0.5);
    expect(down.elbowL[1]).toBeLessThan(0.12);
    expect(up.elbowL[1]).toBeGreaterThan(0.2);
    expect(at("high-plank", 0).elbowL[1]).toBeGreaterThan(0.2);
  });
});

describe("walks that travel", () => {
  // Melvin, 2026-11-14: the audit found band walks, shuffles and skaters playing cossack squats in place.
  const span = (id: string, axis: 0 | 2) => {
    const m = motionFor(id);
    const v = Array.from({ length: 41 }, (_, i) => jointsAt(m, B, i / 40).hipC[axis]);
    return Math.max(...v) - Math.min(...v);
  };
  it("moves sideways on side walks, shuffles, skaters and the sideways sled drag", () => {
    for (const id of ["band-lateral-walk", "lateral-shuffle", "lateral-squat-walk", "sled-lateral-drag", "skater-jumps", "lateral-bound"])
      expect(span(id, 2), id).toBeGreaterThan(0.3);
  });
  it("moves forward and back on the monster walk, squat walk and crab walk", () => {
    for (const id of ["band-monster-walk", "duck-walk", "crab-walk"]) expect(span(id, 0), id).toBeGreaterThan(0.25);
    // the crab walk faces up: hands behind the shoulders' line, feet in front
    const J = jointsAt(motionFor("crab-walk"), B, 0);
    expect(J.handL[0]).toBeLessThan(J.hipC[0] - 0.3);
    expect(J.ankleL[0]).toBeGreaterThan(J.hipC[0] + 0.2);
  });
  it("lands skater jumps on one leg with the other swept behind", () => {
    const J = jointsAt(motionFor("skater-jumps"), B, 1);
    expect(J.ankleL[1]).toBeGreaterThan(J.ankleR[1] + 0.15);
    expect(J.ankleL[0]).toBeLessThan(J.ankleR[0] - 0.2);
  });
  it("walks backwards on the backward treadmill walk and elliptical", () => {
    expect(motionFor("backward-treadmill-walk").phases[0]![1]).toBe(1);
    expect(motionFor("elliptical-backward").phases[0]![2]).toBe(0);
  });
});

describe("floor positions", () => {
  // Melvin, 2026-11-14 audit: reverse planks and walkouts played glute bridges, side-lying moves a side plank,
  // handstands pike push-ups and several planks the forearm plank.
  const at = (id: string, d = 0) => jointsAt(motionFor(id), B, d);
  it("faces up on the reverse plank, hands behind on straight arms and heels down", () => {
    const J = at("reverse-plank");
    expect(J.handL[0]).toBeLessThan(J.hipC[0] - 0.3);
    expect(J.elbowL[1]).toBeGreaterThan(0.2);
    expect(J.hipC[1]).toBeGreaterThan(0.3);
  });
  it("walks the heels out on walkouts and slides them on slider leg curls", () => {
    for (const id of ["hamstring-walkout", "slider-leg-curl"]) expect(at(id, 0.5).ankleL[0], id).toBeGreaterThan(at(id, 0).ankleL[0] + 0.3);
  });
  it("lies flat on the side for side-lying moves", () => {
    for (const id of ["side-lying-leg-raise", "band-clamshell", "side-lying-adduction"]) expect(motionFor(id).roll?.(0), id).toBe(-90);
  });
  it("stacks handstands over the hands and walks up the wall", () => {
    const H = at("freestanding-handstand");
    expect(H.ankleL[1]).toBeGreaterThan(H.hipC[1] + 0.7);
    expect(H.hipC[1]).toBeGreaterThan(H.shC[1] + 0.4);
    expect(at("handstand-push-up", 1).head[1]).toBeLessThan(at("handstand-push-up", 0).head[1] - 0.2);
    expect(at("wall-walk", 0.5).ankleL[1]).toBeGreaterThan(at("wall-walk", 0).ankleL[1] + 0.8);
  });
  it("puts the knee plank on the knees and the high-hand planks on straight arms", () => {
    expect(at("knee-plank").kneeL[1]).toBeLessThan(0.12);
    for (const id of ["ring-plank", "planche-lean", "plank-pull-through"]) expect(at(id).elbowL[1], id).toBeGreaterThan(0.2);
    expect(at("plank-to-pike", 1).hipC[1]).toBeGreaterThan(at("plank-to-pike", 0).hipC[1] + 0.3);
  });
});

describe("push-up variations", () => {
  // Melvin, 2026-11-14 audit: these all played the plain push-up.
  const at = (id: string, d: number) => jointsAt(motionFor(id), B, d);
  it("claps in the air, brings a knee to the elbow, shifts to one hand and slides across", () => {
    const air = at("clap-push-up", -0.3);
    expect(air.handL[1]).toBeGreaterThan(0.2);
    expect(air.handR[2] - air.handL[2]).toBeLessThan(0.15);
    const knee = at("spiderman-push-up", 0.5);
    expect(knee.kneeL[2]).toBeLessThan(-0.3);
    expect(knee.kneeL[0]).toBeGreaterThan(at("spiderman-push-up", 0).kneeL[0] + 0.2);
    expect(Math.abs(at("archer-push-up", 0.5).shC[2])).toBeGreaterThan(0.15);
    expect(Math.abs(at("typewriter-push-up", 0.375).shC[2])).toBeGreaterThan(0.15);
  });
  it("keeps one hand off the floor on the one-arm push-up and lifts both on hand-release push-ups", () => {
    expect(at("one-arm-push-up", 0).handL[1]).toBeGreaterThan(0.3);
    const off = at("hand-release-push-up", 1.4);
    expect(Math.min(off.handL[1], off.handR[1])).toBeGreaterThan(0.08);
    const tap = at("shoulder-tap-push-up", -0.5);
    expect(tap.handL[1]).toBeGreaterThan(0.2);
  });
  it("opens the arms on ring flys and bends the elbows overhead on bodyweight skull crushers", () => {
    const fly = at("ring-fly", 1);
    expect(fly.handR[2] - fly.handL[2]).toBeGreaterThan(1);
    const top = at("bodyweight-skull-crusher", 0),
      bottom = at("bodyweight-skull-crusher", 1);
    expect(bottom.head[1]).toBeLessThan(top.head[1] - 0.1);
    expect(top.handR[1]).toBeGreaterThan(0.6);
  });
  it("kneels, stands at a wall, sinks between blocks, staggers the hands, leans past them and reaches up", () => {
    // Melvin, 2026-11-14: "different variations of push ups all look the same"
    const knee = at("knee-push-up", 1);
    expect(knee.kneeL[1]).toBeLessThan(0.16);
    expect(knee.ankleL[1]).toBeLessThan(0.2);
    const wall = at("wall-push-up", 0.5);
    expect(wall.head[1]).toBeGreaterThan(1.3);
    expect(props("wall-push-up").length).toBeGreaterThan(0);
    expect(at("deficit-push-up", 1).shC[1]).toBeLessThan(at("push-up", 1).shC[1] - 0.08);
    expect(props("deficit-push-up").length).toBe(2);
    const st = at("staggered-push-up", 0);
    expect(Math.abs(st.handL[0] - st.handR[0])).toBeGreaterThan(0.2);
    const pl = at("pseudo-planche-push-up", 0);
    expect(pl.shC[0]).toBeGreaterThan(pl.handL[0] + 0.1);
    expect(at("push-up-rotation", -1).handR[1]).toBeGreaterThan(1);
    const scap = (d: number) => at("scap-push-up", d).shC[1];
    expect(scap(0) - scap(1)).toBeLessThan(0.08);
    // Ball push-ups use load "ball" only — no stand-in box under the sphere (Melvin, 2026-12-01).
    expect(props("med-ball-push-up").length).toBe(0);
  });
});

describe("jumps and hops", () => {
  // Melvin, 2026-11-14 audit: these played the jump squat, a calf raise, a back lunge or a jog.
  const m = (id: string) => motionFor(id);
  const at = (id: string, d: number) => jointsAt(m(id), B, d);
  const air = (id: string, d: number) => Math.min(at(id, d).ankleL[1], at(id, d).ankleR[1]);
  it("leaves the floor on every jump and hop, rope jumps included", () => {
    for (const id of ["jump-rope", "double-unders", "pogo-hops", "pogo-jumps", "tuck-jump", "squat-jack", "line-hops"])
      expect(air(id, 0.25), id).toBeGreaterThan(air(id, 0) + 0.04);
  });
  // Melvin, 2026-11-17: ankle hops rose onto the toes but never left the floor, because pointing the
  // toes in the air dropped them as far as the ankles rose. The whole foot clears the floor now.
  const sole = (id: string, d: number) => {
    const J = at(id, d);
    return Math.min(J.toeL[1], J.toeR[1], J.heelL[1], J.heelR[1]);
  };
  const highest = (id: string) => Math.max(...Array.from({ length: 101 }, (_, i) => sole(id, i / 100)));
  it("lifts the whole foot, toes included, off the floor on every jump", () => {
    const jumps = [
      "jump-rope",
      "double-unders",
      "pogo-hops",
      "pogo-jumps",
      "jump-rope-single-leg",
      "jump-rope-crossover",
      "jump-rope-boxer-skip",
      "line-hops",
      "squat-jack",
      "in-and-out-jumps",
      "single-leg-hop",
      "single-leg-lateral-hop",
      "lateral-hop",
      "broad-jump",
      "squat-jump-180",
      "jump-squat",
      "jumping-jacks",
      "star-jump",
      "seal-jack",
      "cross-jack",
      "burpee",
    ];
    for (const id of jumps) expect(highest(id), id).toBeGreaterThan(0.05);
    // a step jack keeps a foot down
    expect(highest("step-jack")).toBeLessThan(0.02);
  });
  it("bounces ankle hops off the balls of the feet with nearly straight knees", () => {
    for (let i = 0; i <= 100; i++) {
      const J = at("pogo-hops", i / 100);
      // heels never touch down
      expect(Math.min(J.heelL[1], J.heelR[1])).toBeGreaterThan(0.05);
      // knees stay nearly straight: hip to ankle is almost the whole leg
      const reach = Math.hypot(J.hipR[0] - J.ankleR[0], J.hipR[1] - J.ankleR[1], J.hipR[2] - J.ankleR[2]);
      expect(reach).toBeGreaterThan((B.thigh + B.shin) * 0.95);
    }
    // and the whole body lifts: the hips rise more than 10 cm at the top of each hop
    expect(at("pogo-hops", 0.25).hipC[1] - at("pogo-hops", 0).hipC[1]).toBeGreaterThan(0.1);
  });
  it("travels: forward on broad and frog jumps, sideways on lateral hops and line hops", () => {
    expect(at("broad-jump", 0.5).hipC[0]).toBeGreaterThan(at("broad-jump", 0).hipC[0] + 0.8);
    expect(at("frog-jump", 0.5).hipC[0]).toBeGreaterThan(at("frog-jump", 0).hipC[0] + 0.6);
    expect(at("lateral-hop", 0.5).hipC[2] - at("lateral-hop", 0).hipC[2]).toBeGreaterThan(0.4);
    expect(at("line-hops", 0.5).hipC[2] - at("line-hops", 0).hipC[2]).toBeGreaterThan(0.2);
  });
  it("hops on one leg, tucks the knees, lands wide and turns half way round", () => {
    const one = at("single-leg-hop", 0);
    expect(one.ankleL[1]).toBeGreaterThan(one.ankleR[1] + 0.2);
    const tuck = at("tuck-jump", 0.25);
    expect(tuck.kneeL[1]).toBeGreaterThan(tuck.hipC[1] - 0.25);
    const jack = (d: number) => at("squat-jack", d).ankleR[2] - at("squat-jack", d).ankleL[2];
    expect(jack(0.5)).toBeGreaterThan(jack(0) + 0.3);
    expect(m("squat-jump-180").yaw?.(0.5)).toBe(180);
    expect(m("jump-squat").yaw).toBeUndefined();
  });
  it("switches legs in the air on jumping lunges and crosses behind on curtsy lunges", () => {
    expect(at("jumping-lunge", 0).ankleR[0]).toBeGreaterThan(at("jumping-lunge", 0).ankleL[0] + 0.5);
    expect(at("jumping-lunge", 0.5).ankleL[0]).toBeGreaterThan(at("jumping-lunge", 0.5).ankleR[0] + 0.5);
    const c = at("curtsy-lunge", 1);
    expect(c.ankleL[2]).toBeGreaterThan(c.ankleR[2]);
    expect(c.ankleL[0]).toBeLessThan(c.ankleR[0] - 0.3);
  });
  it("kicks the heels up on butt kicks and drops the back knee on skater and shrimp squats", () => {
    const k = at("butt-kicks", 1);
    expect(k.ankleL[1]).toBeGreaterThan(k.kneeL[1] + 0.2);
    expect(k.ankleR[1]).toBeLessThan(0.15);
    for (const id of ["skater-squat", "shrimp-squat"]) {
      const bottom = at(id, 1);
      expect(bottom.kneeL[1], id).toBeLessThan(0.15);
      expect(bottom.ankleL[1], id).toBeGreaterThan(0.05);
    }
    const shrimp = at("shrimp-squat", 1);
    expect(Math.hypot(shrimp.handL[0] - shrimp.ankleL[0], shrimp.handL[1] - shrimp.ankleL[1])).toBeLessThan(0.2);
  });
});

describe("hangs, one-leg squats and lifts", () => {
  // Melvin, 2026-11-14 audit: these played a pull-up, a hanging knee raise, a two-leg squat, a back
  // squat, a standing pulldown or a deadlift.
  const m = (id: string) => motionFor(id);
  const at = (id: string, d: number) => jointsAt(m(id), B, d);
  it("gets over the bar on muscle-ups and turns the body around it on skin the cat and the tuck front lever", () => {
    for (const id of ["muscle-up", "ring-muscle-up"]) {
      const top = at(id, 1);
      expect(top.shC[1], id).toBeGreaterThan(top.handR[1] + 0.4);
    }
    const inverted = at("skin-the-cat", 2 / 3);
    expect(inverted.hipC[1]).toBeGreaterThan(inverted.shC[1] + 0.3);
    const lever = at("tuck-front-lever", 1);
    expect(Math.abs(lever.hipC[1] - lever.shC[1])).toBeLessThan(0.1);
  });
  it("swings the legs side to side on windshield wipers and moves over one hand on archer and typewriter pull-ups", () => {
    expect(at("windshield-wiper", 1).ankleR[2]).toBeGreaterThan(0.6);
    expect(at("windshield-wiper", 0).ankleL[2]).toBeLessThan(-0.6);
    expect(at("archer-pull-up", 1).shC[2] - at("archer-pull-up", 0).shC[2]).toBeGreaterThan(0.35);
    expect(at("typewriter-pull-up", 0.55).shC[2]).toBeGreaterThan(0.15);
  });
  // Melvin, 2026-12-01: ball lunge twist held the ball at the hips (inside the torso).
  it("holds the ball in front of the chest and twists it toward the front knee on the ball lunge twist", () => {
    const tall = at("med-ball-lunge-twist", 0);
    const bottom = at("med-ball-lunge-twist", 1);
    const mid = (J: typeof tall) => [(J.handL[0] + J.handR[0]) / 2, (J.handL[1] + J.handR[1]) / 2, (J.handL[2] + J.handR[2]) / 2] as const;
    const t = mid(tall),
      b = mid(bottom);
    expect(t[0]).toBeGreaterThan(tall.shC[0] + 0.12);
    expect(b[2]).toBeGreaterThan(t[2] + 0.15);
    expect(b[2]).toBeGreaterThan(0.15);
  });
  // Melvin, 2026-12-01: ball push-up drew a box under the sphere; reverse lunge put the ball in the hips.
  it("uses only the blue ball on ball push-ups and holds it at the chest on ball reverse lunges", () => {
    const push = motionFor("med-ball-push-up");
    expect(push.load).toBe("ball");
    expect((push.props?.(B) ?? []).some((p) => p.kind === "box")).toBe(false);
    const J = at("med-ball-reverse-lunge", 0);
    const mx = (J.handL[0] + J.handR[0]) / 2;
    expect(mx).toBeGreaterThan(J.shC[0] + 0.12);
    expect((J.handL[1] + J.handR[1]) / 2).toBeGreaterThan(J.hipC[1] + 0.15);
  });
  // Melvin, 2026-12-01: side toss / rotational throw were seated Russian twists.
  it("throws the ball into a wall on the side toss, not a seated Russian twist", () => {
    for (const id of ["med-ball-side-toss", "med-ball-rotational-throw"]) {
      const load = at(id, 0);
      const thrown = at(id, 1);
      const mz = (J: typeof load) => (J.handL[2] + J.handR[2]) / 2;
      expect(load.hipC[1], id).toBeGreaterThan(0.7);
      expect(mz(thrown), id).toBeGreaterThan(mz(load) + 0.35);
      expect(
        props(id).some((p) => p.kind === "box" && Math.abs(p.at[2]) > 0.5),
        id,
      ).toBe(true);
    }
  });
  // Melvin, 2026-12-01: barbell squat hands sat too close and merged into the arms; then too wide into the collars.
  it("puts barbell squat hands outside the shoulders and inside the collars", () => {
    for (const id of ["back-squat", "front-squat", "box-squat", "pause-squat", "smith-squat", "half-squat"]) {
      const m = motionFor(id);
      expect(m.load, id).toBe("barbell");
      const j = jointsAt(m, B, 0);
      expect(Math.abs(j.handR[2]), id).toBeGreaterThan(Math.abs(j.shR[2]) + 0.06);
      expect(Math.abs(j.handL[2]), id).toBeGreaterThan(Math.abs(j.shL[2]) + 0.06);
      expect(Math.abs(j.handR[2]), id).toBeLessThan(0.45);
      expect(Math.abs(j.handL[2]), id).toBeLessThan(0.45);
    }
  });
  // Melvin, 2026-12-01: leg curl / extension machine was wire-only boxes that vanished in the lab.
  it("skins the leg curl and leg extension machine so the pads and frame show", () => {
    for (const id of ["lying-leg-curl", "seated-leg-curl", "leg-extension", "single-leg-curl"]) {
      const boxes = props(id).filter((p) => p.kind === "box");
      expect(boxes.length, id).toBeGreaterThanOrEqual(3);
      expect(
        boxes.every((p) => p.kind === "box" && !!p.color),
        id,
      ).toBe(true);
      expect(
        props(id).some((p) => p.kind === "pole"),
        id,
      ).toBe(true);
      expect(
        props(id).some((p) => p.kind === "rail"),
        id,
      ).toBe(true);
    }
  });
  // Melvin, 2026-12-01: leg press footplate was tilted away from the soles.
  it("puts the leg press footplate flush with the soles on every stance", () => {
    for (const id of [
      "leg-press",
      "narrow-leg-press",
      "wide-leg-press",
      "high-foot-leg-press",
      "low-foot-leg-press",
      "single-leg-press",
      "paused-leg-press",
    ]) {
      const m = motionFor(id);
      const plate = props(id).find((p) => p.kind === "box" && p.follow === "ankles");
      expect(plate && plate.kind === "box" && plate.tilt, id).toBeCloseTo(40.36, 0);
      const j = jointsAt(m, B, 0);
      const heel = j.heelL,
        toe = j.toeL,
        ank = j.ankleL;
      const fd = [toe[0] - heel[0], toe[1] - heel[1]] as const;
      const fl = Math.hypot(fd[0], fd[1]) || 1;
      const n1 = [-fd[1] / fl, fd[0] / fl] as const;
      const n2 = [fd[1] / fl, -fd[0] / fl] as const;
      const mid: [number, number] = [(heel[0] + toe[0]) / 2, (heel[1] + toe[1]) / 2];
      const toAnk = [ank[0] - mid[0], ank[1] - mid[1]] as const;
      const inward = n1[0] * toAnk[0] + n1[1] * toAnk[1] > n2[0] * toAnk[0] + n2[1] * toAnk[1] ? n1 : n2;
      const outDeg = (Math.atan2(-inward[1], -inward[0]) * 180) / Math.PI;
      expect(plate, id).toBeTruthy();
      expect(outDeg, id).toBeCloseTo(plate && plate.kind === "box" ? (plate.tilt ?? 0) : 0, 0);
    }
  });
  // Melvin, 2026-12-01: calf raise on the hack squat used the vertical standing-calf frame.
  it("draws the hack squat calf raise on an angled sled, not upright rails", () => {
    const boxes = props("hack-squat-calf-raise").filter((p) => p.kind === "box");
    const rails = props("hack-squat-calf-raise").filter((p) => p.kind === "rail");
    expect(rails.length).toBe(0);
    expect(boxes.some((p) => p.kind === "box" && (p.tilt ?? 0) !== 0)).toBe(true);
    const guides = boxes.filter((p) => p.kind === "box" && p.color === PLATE_FILL.silver);
    expect(guides.length).toBeGreaterThanOrEqual(2);
    expect(guides.every((p) => p.kind === "box" && (p.tilt ?? 0) !== 0)).toBe(true);
  });
  // Melvin, 2026-12-01: band pushdown's overhead bar was unpainted steel wire — should be silver.
  it("paints the overhead bar silver on the band pushdown", () => {
    const bar = props("band-pushdown").find((p) => p.kind === "rail");
    expect(bar && bar.kind === "rail" && bar.color).toBe(PLATE_FILL.silver);
  });
  // Melvin, 2026-12-01: band shin raise wall was wire-only — should be a filled panel.
  it("skins the wall on the band shin raise", () => {
    const wall = props("band-tibialis-raise").find((p) => p.kind === "box");
    expect(wall && wall.kind === "box" && wall.color).toBe(WALL_FILL);
  });
  // Melvin, 2026-12-01: band assisted dip bars were unpainted wire — should be silver.
  it("paints the parallel bars silver on the band assisted dip", () => {
    const dipRails = props("band-assisted-dip").filter((p) => p.kind === "rail");
    expect(dipRails.length).toBeGreaterThanOrEqual(4);
    expect(dipRails.every((p) => p.kind === "rail" && p.color === PLATE_FILL.silver)).toBe(true);
  });
  // Melvin, 2026-12-01: barbell wrist curl had load barbell but no bar joint, so no weights drew.
  it("draws a loaded barbell on the barbell wrist curl", () => {
    const m = motionFor("barbell-wrist-curl");
    expect(m.load).toBe("barbell");
    for (const d of [0, 0.5, 1]) {
      const J = jointsAt(m, B, d);
      expect(J.bar, `d=${d}`).toBeTruthy();
      expect(J.bar![0]).toBeCloseTo((J.handL[0] + J.handR[0]) / 2, 3);
      expect(J.bar![1]).toBeCloseTo((J.handL[1] + J.handR[1]) / 2, 3);
    }
  });
  // Melvin, 2026-12-01: behind-the-body cable curl shared one bar and one cable to both hands.
  it("gives each hand its own cable on the behind-the-body cable curl", () => {
    const m = motionFor("behind-body-cable-curl");
    expect(m.load).not.toBe("handle");
    const c = cables("behind-body-cable-curl");
    expect(c.map((p) => p.to).sort()).toEqual(["handL", "handR"]);
    expect(c.every((p) => Array.isArray(p.from) && p.from[0]! < 0)).toBe(true);
  });
  // Melvin, 2026-12-01: back-extension bench was a floating pad + one post — needs a floor base.
  it("sits the back-extension bench on the floor with a base and twin uprights", () => {
    const p = props("back-extension");
    const base = p.find((q) => q.kind === "box" && q.at[1] < 0.1 && !q.follow);
    expect(base).toBeTruthy();
    expect(p.filter((q) => q.kind === "rail" && q.axis === "y").length).toBeGreaterThanOrEqual(4);
    expect(p.filter((q) => q.kind === "box" && (q.tilt ?? 0) > 90).length).toBeGreaterThanOrEqual(1);
  });
  // Melvin, 2026-12-01: assisted chin-up machine was a free bar with one cable — needs frame, pad, stack.
  it("builds an assisted pull-up machine with frame, knee pad and paired cables", () => {
    for (const id of ["assisted-chin-up-machine", "assisted-pull-up"]) {
      const p = props(id);
      expect(p.filter((q) => q.kind === "rail").length, id).toBeGreaterThanOrEqual(5);
      expect(
        p.some((q) => q.kind === "box" && q.follow === "hipC"),
        id,
      ).toBe(true);
      expect(p.filter((q) => q.kind === "cable").length, id).toBe(2);
      expect(at(id, 1).ankleL[1], id).toBeGreaterThan(at(id, 0).ankleL[1]);
    }
  });
  it("pulls the power clean from the floor and holds the bar overhead on the overhead squat", () => {
    expect(m("power-clean").pose(B, 2).bar![1]).toBeLessThan(0.3);
    const ohs = at("overhead-squat", 1);
    expect(ohs.handR[1]).toBeGreaterThan(ohs.head[1]);
  });
  it("squats on one leg on pistols and the one-leg wall sit, and holds still against the wall", () => {
    for (const id of ["pistol-squat", "box-pistol-squat", "assisted-pistol-squat", "single-leg-wall-sit"]) {
      const bottom = at(id, 1);
      expect(bottom.ankleL[1], id).toBeGreaterThan(0.1);
      expect(bottom.ankleL[0], id).toBeGreaterThan(bottom.kneeL[0]);
    }
    expect(m("wall-sit").phases.some((p) => p[3] === "Hold" && p[1] === p[2])).toBe(true);
    const sissy = at("sissy-squat", 1);
    expect(sissy.kneeR[0]).toBeGreaterThan(sissy.ankleR[0] + 0.3);
    expect(sissy.shC[0]).toBeLessThan(sissy.kneeR[0]);
  });
  it("lies on a bench for pullovers and slams the ball into the floor", () => {
    for (const id of ["db-pullover", "barbell-pullover", "kb-pullover"]) {
      expect(Math.abs(at(id, 0).hipC[1] - at(id, 0).shC[1]), id).toBeLessThan(0.05);
      expect(at(id, 1).handR[0], id).toBeLessThan(at(id, 1).shC[0]);
    }
    expect(at("med-ball-slam", 0).handR[1]).toBeGreaterThan(at("med-ball-slam", 0).head[1]);
    expect(at("med-ball-slam", 1).handR[1]).toBeLessThan(0.4);
  });
});

describe("the rest of the audit", () => {
  // Melvin, 2026-11-14 audit: these played a row, a carry, a calf raise, a donkey kick, a glute
  // kickback, standing still, a mountain climber, a machine press, a dead bug, a burpee, a swing or
  // a Pallof press.
  const m = (id: string) => motionFor(id);
  const at = (id: string, d: number) => jointsAt(m(id), B, d);
  it("straightens the arm back on triceps kickbacks", () => {
    for (const id of ["db-kickback", "band-kickback", "cable-triceps-kickback"]) {
      expect(at(id, 1).handR[0], id).toBeLessThan(at(id, 1).elbowR[0] - 0.15);
      expect(at(id, 0).handR[1], id).toBeLessThan(at(id, 0).elbowR[1] - 0.15);
    }
  });
  it("pulls a sled on a strap, lifts the toes, and moves the leg out, across or up behind", () => {
    for (const id of ["sled-drag", "sled-pull", "sled-row"])
      expect(
        m(id)
          .props?.(B)
          .some((p) => p.kind === "box"),
        id,
      ).toBe(true);
    expect(m("tibialis-raise").pose(B, 1).foot).toBeLessThan(-20);
    expect(at("fire-hydrant", 1).kneeR[2]).toBeGreaterThan(at("fire-hydrant", 0).kneeR[2] + 0.25);
    expect(at("cable-hip-abduction", 1).ankleR[2]).toBeGreaterThan(0.45);
    expect(at("cable-hip-adduction", 1).ankleR[2]).toBeLessThan(0);
    expect(at("cable-standing-leg-curl", 1).ankleR[1]).toBeGreaterThan(at("cable-standing-leg-curl", 1).kneeR[1]);
  });
  it("bends sideways on side bends and lifts a knee to the side on the standing oblique crunch", () => {
    for (const id of ["db-side-bend", "kb-side-bend"]) expect(at(id, 1).shC[2] - at(id, 1).hipC[2], id).toBeGreaterThan(0.15);
    expect(at("cable-side-bend", 1).shC[2] - at("cable-side-bend", 0).shC[2]).toBeGreaterThan(0.25);
    expect(at("standing-oblique-crunch", 1).kneeR[2]).toBeGreaterThan(0.3);
  });
  it("punches, tucks both knees, passes the ball and presses the dip handles down", () => {
    expect(at("shadow-boxing", 0.25).handL[0]).toBeGreaterThan(at("shadow-boxing", 0).handL[0] + 0.3);
    expect(at("shadow-boxing", 0.75).handR[0]).toBeGreaterThan(at("shadow-boxing", 0.5).handR[0] + 0.3);
    for (const id of ["ring-knee-tuck", "slider-knee-tuck"]) {
      const tuck = at(id, 1);
      expect(Math.abs(tuck.ankleL[0] - tuck.ankleR[0]), id).toBeLessThan(0.02);
      expect(tuck.ankleL[0], id).toBeGreaterThan(at(id, 0).ankleL[0] + 0.4);
    }
    expect(at("med-ball-chest-pass", 1).handR[0]).toBeGreaterThan(at("med-ball-chest-pass", 0).handR[0] + 0.3);
    expect(at("seated-dip-machine", 1).handR[1]).toBeLessThan(at("seated-dip-machine", 0).handR[1] - 0.3);
  });
  it("slides a heel out, snatches the dumbbells overhead, figure-eights the bell and holds the Pallof press out", () => {
    expect(at("heel-slide", 0.25).ankleL[0]).toBeGreaterThan(at("heel-slide", 0).ankleL[0] + 0.25);
    expect(at("db-devil-press", 3 / 8).hipC[1]).toBeLessThan(0.5);
    expect(at("db-devil-press", 7 / 8).handR[1]).toBeGreaterThan(at("db-devil-press", 7 / 8).head[1]);
    expect(at("kb-figure-eight", 0.25).handR[2]).toBeGreaterThan(0.15);
    expect(at("kb-figure-eight", 0.75).handR[2]).toBeLessThan(-0.05);
    for (const id of ["pallof-squat", "pallof-reverse-lunge"]) {
      expect(at(id, 1).hipC[1], id).toBeLessThan(at(id, 0).hipC[1] - 0.2);
      expect(at(id, 1).handR[0] - at(id, 1).shC[0], id).toBeGreaterThan(0.4);
    }
  });
  it("curls then presses, and leans back from the rings into a curl, a face pull, a Y and a reverse fly", () => {
    const top = at("hammer-curl-to-press", 1);
    expect(top.handR[1]).toBeGreaterThan(top.head[1]);
    expect(at("ring-biceps-curl", 1).handR[1]).toBeGreaterThan(at("ring-biceps-curl", 1).shR[1]);
    expect(at("ring-y-raise", 1).handR[2]).toBeGreaterThan(0.45);
    expect(at("ring-reverse-fly", 1).handR[2]).toBeGreaterThan(0.6);
    expect(at("ring-face-pull", 1).elbowR[2]).toBeGreaterThan(0.3);
  });
});

describe("one-arm moves", () => {
  // Melvin, 2026-11-14: the one-arm dumbbell bench press pressed with both hands.
  const at = (id: string, d: number) => jointsAt(motionFor(id), B, d);
  const moved = (id: string, k: "handL" | "handR") => Math.hypot(...at(id, 0)[k].map((x, i) => x - at(id, 1)[k][i]!));
  it("works the right arm while the left hand rests on the hip", () => {
    for (const id of [
      "db-single-arm-bench",
      "kb-single-arm-bench-press",
      "db-one-arm-floor-press",
      "db-single-arm-press",
      "single-arm-cable-row",
      "single-arm-machine-press",
      "one-arm-cable-pulldown",
    ]) {
      expect(moved(id, "handR"), id).toBeGreaterThan(0.3);
      expect(moved(id, "handL"), id).toBeLessThan(0.15);
      expect(motionFor(id).hold, id).toBe("R");
    }
  });
});

describe("combos and Olympic lifts", () => {
  // Melvin, 2026-11-14: "Clean and jerk doesn't have the jerk movement", "Split jerk doesn't split",
  // and moves with two parts in the name should do both.
  const at = (id: string, d: number) => jointsAt(motionFor(id), B, d);
  const overhead = (id: string, d: number) => {
    const j = at(id, d);
    return Math.min(j.handL[1], j.handR[1]) > j.head[1] + 0.2;
  };
  it("splits the feet under the bar on the split jerk and the clean and jerk, and squats under on the push jerk", () => {
    for (const id of ["split-jerk", "clean-and-jerk"]) {
      const c = at(id, 0.5);
      expect(c.ankleR[0] - c.ankleL[0], id).toBeGreaterThan(0.6);
      expect(overhead(id, 0.5), id).toBe(true);
      expect(overhead(id, 0), id).toBe(false);
    }
    const push = at("push-jerk", 0.5);
    expect(Math.abs(push.ankleR[0] - push.ankleL[0])).toBeLessThan(0.1);
    expect(push.hipC[1]).toBeLessThan(at("push-jerk", 0).hipC[1] - 0.08);
    expect(overhead("push-jerk", 0.5)).toBe(true);
  });
  it("cleans from the floor before the jerk, and snatches straight overhead on a wide grip", () => {
    expect(at("clean-and-jerk", 3).handR[1]).toBeLessThan(0.4);
    for (const id of ["power-snatch", "hang-snatch"]) {
      expect(overhead(id, 0.5), id).toBe(true);
      expect(overhead(id, 1), id).toBe(false);
      expect(motionFor(id).grip, id).toBeGreaterThan(0.35);
    }
    expect(at("power-snatch", 2).handR[1]).toBeLessThan(0.4);
  });
  it("presses after the clean, and the burpees do their own finish", () => {
    for (const id of ["kb-clean-and-press", "db-clean-and-press"]) {
      expect(at(id, -1).handR[1], id).toBeGreaterThan(at(id, -1).head[1] + 0.2);
      expect(at(id, 0).handR[1], id).toBeLessThan(at(id, 0).head[1]);
    }
    expect(overhead("burpee-pull-up", 0.75)).toBe(true);
    expect(at("burpee-pull-up", 1).head[1]).toBeGreaterThan(at("burpee-pull-up", 0.75).head[1] + 0.3);
    expect(props("burpee-pull-up").some((p) => p.kind === "rail")).toBe(true);
    const tuck = at("burpee-tuck-jump", 1);
    expect(tuck.kneeL[1]).toBeGreaterThan(tuck.hipC[1] - 0.15);
    expect(at("sprawl", 0).hipC[1]).toBeLessThan(0.3);
    expect(at("half-burpee", 1).head[1]).toBeLessThan(at("burpee", 1).head[1] - 0.1);
    expect(motionFor("kb-burpee-deadlift").load).toBe("kettlebell");
    expect(cables("cable-squat-to-row")).toHaveLength(1);
    expect(at("cable-squat-to-row", -1).handR[0]).toBeLessThan(at("cable-squat-to-row", 0).handR[0] - 0.25);
  });
  it("goes down, halfway up and back down on the one and a half squat", () => {
    const ds = motionFor("one-and-a-half-squat").phases.map((p) => p[2]);
    expect(ds).toEqual([0, 1, 0.5, 1, 0]);
  });
});

describe("moves that travel the way the name says", () => {
  // Melvin, 2026-11-14: "Sideways bear crawl doesn't move sideways … Everything with sideways should move
  // that way, same with forwards or backwards"
  const span = (id: string, axis: 0 | 2) => {
    const m = motionFor(id);
    const xs = Array.from({ length: 81 }, (_, i) => jointsAt(m, B, i / 80).hipC[axis]);
    return Math.max(...xs) - Math.min(...xs);
  };
  const ids = EXERCISES.map((e) => e.id);
  const SIDEWAYS = /^(.+-)?(lateral|sideways)-(.+-)?(walk|crawl|shuffle|bound|hop|jump|burpee|drag)$|^carioca$/;
  const FORWARD = /^(.+-)?(walking|forward|backward)-(.+-)?(lunge|crawl)$|^bear-crawl$/;
  it("travels sideways when the name says lateral or sideways", () => {
    const found = ids.filter((id) => SIDEWAYS.test(id));
    expect(found.length).toBeGreaterThan(10);
    for (const id of found) {
      expect(span(id, 2), id).toBeGreaterThan(0.25);
      expect(span(id, 2), id).toBeGreaterThan(span(id, 0));
    }
    expect(span("bw-lateral-step-up", 2)).toBeGreaterThan(0.15);
  });
  it("travels forward or back when the name says walking, forward or backward", () => {
    const found = ids.filter((id) => FORWARD.test(id));
    expect(found.length).toBeGreaterThan(5);
    for (const id of found) expect(span(id, 0), id).toBeGreaterThan(0.3);
  });
  it("turns around at the end of the walking lunges and comes back", () => {
    const m = motionFor("walking-lunge");
    expect(m.yaw?.(0.45)).toBeCloseTo(90, 0);
    expect(m.yaw?.(0.7)).toBe(180);
  });
});

describe("battle ropes", () => {
  // Melvin, 2026-11-14: "the role is just a straight line … ropes moving like a real rope in a sine wave formation"
  const ropes = (id: string) => props(id).filter((p): p is RopeProp => p.kind === "rope");
  const heights = (id: string, d: number, side: 0 | 1) => ropePoints(ropes(id)[side]!, jointsAt(motionFor(id), B, d)).map((p) => p[1]);
  it("gives every battle rope move two ropes that start in the hands and end at the anchor", () => {
    const ids = EXERCISES.map((e) => e.id).filter((id) => id.startsWith("battle-rope"));
    expect(ids.length).toBeGreaterThan(5);
    for (const id of ids) {
      expect(ropes(id), id).toHaveLength(2);
      const J = jointsAt(motionFor(id), B, 0.3);
      const pts = ropePoints(ropes(id)[1]!, J);
      expect(Math.hypot(...pts[0]!.map((x, i) => x - J.handR[i]!)), id).toBeLessThan(0.01);
      expect(Math.hypot(...pts.at(-1)!.map((x, i) => x - ropes(id)[1]!.to[i]!)), id).toBeLessThan(0.01);
    }
  });
  it("rolls a wave down the rope, out of step on alternating waves and in step on double waves", () => {
    const a = heights("battle-rope-double-waves", 0.1, 1),
      b = heights("battle-rope-double-waves", 0.35, 1);
    // the rope is curved, not straight, and the crest moves as the hands go round
    expect(Math.max(...a.slice(5, 25)) - Math.min(...a.slice(5, 25))).toBeGreaterThan(0.1);
    expect(Math.max(...a.slice(5, 25).map((y, i) => Math.abs(y - b[i + 5]!)))).toBeGreaterThan(0.1);
    const same = (id: string) => heights(id, 0.2, 0).every((y, i) => Math.abs(y - heights(id, 0.2, 1)[i]!) < 0.01);
    expect(same("battle-rope-double-waves")).toBe(true);
    expect(same("battle-rope-alternating-waves")).toBe(false);
    expect(ropes("battle-rope-side-slams")[0]!.axis).toBe("z");
  });
  // Melvin, 2026-12-01: battle ropes were flat ribbons — should be cylindrical tubes.
  it("builds a cylindrical tube mesh along each battle rope", () => {
    const J = jointsAt(motionFor("battle-ropes"), B, 0.3);
    const path = ropePoints(ropes("battle-ropes")[0]!, J, 32);
    const radial = 8;
    const { pos, idx } = ropeTube(path, 0.022, radial);
    expect(path.length).toBe(33);
    expect(pos.length / 3).toBe(path.length * radial);
    expect(idx.length).toBe((path.length - 1) * radial * 6);
    // A ring around the hand end is spread around the path, not a flat strip.
    const c = path[0]!;
    let maxR = 0;
    for (let r = 0; r < radial; r++) {
      const o = r * 3;
      maxR = Math.max(maxR, Math.hypot(pos[o]! - c[0], pos[o + 1]! - c[1], pos[o + 2]! - c[2]));
    }
    expect(maxR).toBeGreaterThan(0.015);
    expect(maxR).toBeLessThan(0.03);
  });
});

describe("incline and decline benches", () => {
  // Melvin, 2026-11-14: "decline exercises don't look declined", and "Decline exercises still aren't declined"
  const at = (id: string, d: number) => jointsAt(motionFor(id), B, d);
  const tilt = (id: string, d = 0) => {
    const j = at(id, d);
    return deg(Math.atan2(j.shC[1] - j.hipC[1], j.hipC[0] - j.shC[0]));
  };
  const deg = (r: number) => (r * 180) / Math.PI;
  it("puts the head below the hips on every decline move, knees hooked over a roller", () => {
    for (const id of [
      "decline-bench-press",
      "db-decline-press",
      "smith-decline-press",
      "db-decline-fly",
      "decline-sit-up",
      "decline-crunch",
    ]) {
      expect(tilt(id), id).toBeLessThan(-10);
      expect(at(id, 0).head[1], id).toBeGreaterThan(0.15);
      expect(at(id, 0).kneeL[1], id).toBeGreaterThan(at(id, 0).hipC[1]);
      expect(props(id).filter((p) => p.kind === "box").length, id).toBeGreaterThanOrEqual(3);
    }
    expect(tilt("decline-sit-up", 1)).toBeGreaterThan(50);
  });
  it("presses straight up over the shoulders on a decline", () => {
    // Melvin, 2026-11-14: "The decline benches look messed up"
    for (const id of ["decline-bench-press", "db-decline-press", "smith-decline-press"]) {
      const j = at(id, 0);
      expect(Math.abs(j.handR[0] - j.shR[0]), id).toBeLessThan(0.06);
      expect(j.handR[1] - j.shR[1], id).toBeGreaterThan(0.4);
    }
  });
  it("raises the shoulders on incline moves", () => {
    for (const id of [
      "incline-skull-crusher",
      "db-incline-skull-crusher",
      "db-incline-fly",
      "incline-cable-fly",
      "incline-bench-press",
      "db-incline-press",
    ])
      expect(tilt(id), id).toBeGreaterThan(20);
    expect(motionFor("db-incline-skull-crusher").load).toBe("dumbbell");
    const up = (id: string) => at(id, 1).handR[1] - at(id, 0).handR[1];
    expect(up("incline-machine-press")).toBeGreaterThan(0.15);
    expect(at("incline-front-raise", 1).handR[1]).toBeGreaterThan(at("incline-front-raise", 1).head[1]);
    const tread = props("incline-walk").find((p) => p.kind === "box");
    expect(tread && "tilt" in tread ? tread.tilt : 0).toBeGreaterThan(5);
  });
  it("wraps the band around the upper back on banded presses", () => {
    // Melvin, 2026-11-14: the band is supposed to go from one hand, across the back, to the other hand
    for (const id of ["banded-push-up", "band-chest-press"])
      expect(
        cables(id).every((c) => c.kind === "cable" && c.from === "upperBack"),
        id,
      ).toBe(true);
    expect(cables("band-pull-apart").some((c) => c.kind === "cable" && c.from === "upperBack")).toBe(false);
  });
});

describe("wall walk", () => {
  // Melvin, 2026-11-14: "Wall walks don't have the person walking, there is also no wall"
  it("walks the feet up the wall one at a time and the hands in one at a time", () => {
    const m = motionFor("wall-walk");
    const wall = props("wall-walk").find((p) => p.kind === "box");
    expect(wall).toBeDefined();
    const j = jointsAt(m, B, 0.125 * 0.15);
    expect(j.ankleL[1]).not.toBeCloseTo(j.ankleR[1], 2);
    const k = jointsAt(m, B, 0.125 * 0.65);
    expect(k.handL[1]).toBeGreaterThan(k.handR[1] + 0.02);
  });
  it("puts the balls of the feet on the wall, toes pointing down", () => {
    // Melvin, 2026-11-14: "Feet are facing the wrong way on the wall walks"
    const j = jointsAt(motionFor("wall-walk"), B, 0.9);
    for (const s of ["L", "R"] as const) expect(j[`toe${s}`][1]).toBeLessThan(j[`ankle${s}`][1] - 0.1);
  });
});

describe("single-leg hip thrust", () => {
  // Melvin, 2026-11-14: the free leg looked backwards, the upper back should be higher on the bench, arms out flat on it
  it("holds the free leg out in front, upper back on the bench and arms out along it", () => {
    for (const id of ["single-leg-hip-thrust", "db-single-leg-hip-thrust"]) {
      const j = jointsAt(motionFor(id), B, 0);
      expect(j.ankleR[0], id).toBeGreaterThan(j.kneeR[0]);
      expect(j.kneeR[0], id).toBeGreaterThan(j.hipC[0]);
      expect(j.ankleR[1], id).toBeGreaterThan(0.1);
      expect(j.shC[1], id).toBeGreaterThan(0.45);
    }
    const j = jointsAt(motionFor("single-leg-hip-thrust"), B, 0);
    expect(Math.abs(j.handL[2])).toBeGreaterThan(0.5);
    expect(Math.abs(j.handL[1] - j.shC[1])).toBeLessThan(0.08);
  });
});

describe("bar on the hips", () => {
  // Melvin, 2026-12-01: elbows were bent the wrong way on barbell hip thrust / glute bridge
  it("flares the elbows out beside the bar, not up through the torso", () => {
    for (const id of ["hip-thrust", "barbell-glute-bridge", "barbell-hip-thrust-pause"]) {
      const j = jointsAt(motionFor(id), B, 0.5);
      expect(Math.abs(j.elbowR[2]), id).toBeGreaterThan(Math.abs(j.handR[2]));
      expect(Math.abs(j.elbowL[2]), id).toBeGreaterThan(Math.abs(j.handL[2]));
      // Not inverted above the hands toward the ceiling.
      expect(j.elbowR[1], id).toBeLessThan(j.handR[1] + 0.08);
      expect(j.elbowL[1], id).toBeLessThan(j.handL[1] + 0.08);
    }
  });
});

describe("kneeling, seated and chest-down moves, and machines", () => {
  // Melvin, 2026-11-14: "kneeling cable flys don't have the person kneeling check all kneeling exercises",
  // "machine shoulder press doesn't look like a machine especially the handles"
  const at = (id: string, d = 0) => jointsAt(motionFor(id), B, d);
  it("puts both knees on the floor for tall kneeling and one for half kneeling", () => {
    for (const id of [
      "kneeling-cable-fly",
      "tall-kneeling-pallof",
      "kneeling-lat-pulldown",
      "db-tall-kneeling-press",
      "kneeling-face-pull",
    ]) {
      const j = at(id);
      expect(Math.max(j.kneeL[1], j.kneeR[1]), id).toBeLessThan(0.16);
    }
    for (const id of ["half-kneeling-pallof", "db-half-kneeling-press", "half-kneeling-cable-chop"]) {
      const j = at(id);
      expect(j.kneeR[1], id).toBeLessThan(0.16);
      expect(j.kneeL[1], id).toBeGreaterThan(0.3);
      expect(j.ankleL[0], id).toBeGreaterThan(j.hipC[0] + 0.2);
    }
  });
  it("holds one dumbbell or kettlebell at the chest on a good morning, not hanging like an RDL", () => {
    for (const id of ["db-good-morning", "kb-good-morning"] as const) {
      expect(motionFor(id).hold, id).toBe("centre");
      for (const d of [0, 0.5, 1]) {
        const J = at(id, d);
        const lo = Math.min(J.hipC[1], J.shC[1]);
        const hi = Math.max(J.hipC[1], J.shC[1]);
        // hands stay on the torso (chest), not hanging past the knees
        expect(J.handR[1], `${id} ${d}`).toBeGreaterThan(lo - 0.08);
        expect(J.handR[1], `${id} ${d}`).toBeLessThan(hi + 0.08);
        expect(Math.abs(J.handR[0] - J.shC[0]), `${id} ${d}`).toBeLessThan(0.25);
        // clearly higher than a dumbbell RDL at the same depth
        expect(J.handR[1], `${id} ${d}`).toBeGreaterThan(at("db-rdl", d).handR[1] + 0.25);
      }
    }
  });
  it("sits seated moves on a bench and lays spider curls chest-down", () => {
    for (const id of ["seated-db-curl", "db-seated-calf-raise", "seated-calf-raise", "seated-good-morning", "db-seated-rear-delt-raise"]) {
      expect(at(id).hipC[1], id).toBeLessThan(0.6);
      expect(
        props(id).some((p) => p.kind === "box"),
        id,
      ).toBe(true);
    }
    const sp = at("spider-curl");
    expect(sp.shC[0] - sp.hipC[0]).toBeGreaterThan(0.3);
    expect(at("seated-db-curl", 1).handR[1]).toBeGreaterThan(at("seated-db-curl", 0).handR[1] + 0.2);
    expect(at("seated-good-morning", 1).shC[0]).toBeGreaterThan(at("seated-good-morning", 0).shC[0] + 0.3);
    expect(at("feet-up-glute-bridge").ankleL[1]).toBeGreaterThan(0.4);
    expect(at("bench-reverse-hyper", 1).ankleR[1]).toBeGreaterThan(at("bench-reverse-hyper", 0).ankleR[1] + 0.4);
  });
  it("draws a machine's lever arms to each handle, not a bar across the hands", () => {
    for (const id of ["machine-shoulder-press", "machine-chest-press", "incline-machine-press", "machine-lateral-raise"]) {
      expect(motionFor(id).load, id).toBe("none");
      expect(props(id).filter((p) => p.kind === "pole").length, id).toBe(2);
      expect(props(id).filter((p) => p.kind === "rail").length, id).toBeGreaterThanOrEqual(2);
    }
    expect(props("single-arm-shoulder-press-machine").filter((p) => p.kind === "pole")).toHaveLength(1);
  });
});
