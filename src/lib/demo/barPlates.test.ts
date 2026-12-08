import { describe, expect, it } from "vitest";

import { loadBar, plateStyle, withBumpers } from "@/lib/plates";

import {
  barDiscs,
  bellHeadSize,
  bellKey,
  DECORATIVE,
  DECORATIVE_SMALL,
  DECORATIVE_TRAP,
  decorativeBellWeight,
  discSize,
  loadingKey,
  poleDiscs,
  poleRadii,
  sleeveStack,
  trapDiscs,
} from "./barPlates";

const LB = [
  { weight: 45, count: 8 },
  { weight: 35, count: 2 },
  { weight: 25, count: 4 },
  { weight: 10, count: 4 },
  { weight: 5, count: 4 },
  { weight: 2.5, count: 2 },
];

describe("bumper plates", () => {
  const KG = [
    { weight: 25, count: 2 },
    { weight: 20, count: 2 },
    { weight: 15, count: 2 },
    { weight: 10, count: 2 },
    { weight: 5, count: 2 },
    { weight: 2.5, count: 2 },
  ];
  it("draws every full-size plate the same diameter, thicker as it gets heavier", () => {
    const discs = barDiscs(withBumpers(loadBar(175, 20, KG), true), "kg", false);
    const full = discs.slice(0, 5);
    expect(new Set(full.map((d) => d.r)).size).toBe(1);
    for (let i = 1; i < full.length; i++) expect(full[i]!.w).toBeLessThan(full[i - 1]!.w);
    // the 2.5 kg change plate stays small
    expect(discs[5]!.r).toBeLessThan(full[0]!.r);
  });
  it("keeps the Olympic colours", () => {
    const discs = barDiscs(withBumpers(loadBar(120, 20, KG), true), "kg", false);
    expect(discs.map((d) => d.color)).toEqual(barDiscs(loadBar(120, 20, KG), "kg", false).map((d) => d.color));
  });
  it("makes 10 lb the lightest full-size plate in pounds", () => {
    expect(discSize(10, "lb", 1, true).r).toBe(discSize(45, "lb", 1, true).r);
    expect(discSize(5, "lb", 1, true).r).toBeLessThan(discSize(10, "lb", 1, true).r);
    expect(discSize(10, "lb", 1, false).r).toBeLessThan(discSize(45, "lb", 1, false).r);
  });
  it("redraws when the gym switches to bumpers", () => {
    const iron = loadBar(100, 20, KG);
    expect(loadingKey(withBumpers(iron, true), "kg")).not.toBe(loadingKey(iron, "kg"));
    expect(withBumpers(iron, false)).toBe(iron);
  });
  it("draws the 2D plate graphic the same way", () => {
    expect(plateStyle(10, "kg", true).height).toBe(plateStyle(25, "kg", true).height);
    expect(plateStyle(10, "kg", true).width).toBeLessThan(plateStyle(25, "kg", true).width);
    expect(plateStyle(10, "kg").height).toBeLessThan(plateStyle(25, "kg").height);
  });
});

describe("barPlates", () => {
  it("keeps a decorative stack when no loading is passed", () => {
    expect(barDiscs(null, null, false)).toEqual([...DECORATIVE]);
    expect(trapDiscs(null, "kg")).toEqual([...DECORATIVE_TRAP]);
    expect(poleDiscs(null, "lb")).toBeNull();
    expect(poleRadii(null, "lb")).toBeNull();
    // Pound demos get the same sizes with lb face stamps (not the kg decorative export).
    const smallLb = barDiscs(undefined, "lb", true);
    expect(smallLb).toHaveLength(DECORATIVE_SMALL.length);
    expect(smallLb.map((d) => d.labelNum)).toEqual(["25", "10", "5"]);
    expect(smallLb.map((d) => d.labelUnit)).toEqual(["lb", "lb", "lb"]);
    expect(loadingKey(null, "lb")).toBe("deco:lb");
  });

  it("stacks two 45 lb plates per side for 225 on a 45 lb bar", () => {
    const loading = loadBar(225, 45, LB);
    expect(loading.perSide).toEqual([45, 45]);
    const discs = barDiscs(loading, "lb", false);
    expect(discs).toHaveLength(2);
    expect(discs[0]!.r).toBeGreaterThan(discs[1]!.r - 1e-9); // same size here
    expect(discs[0]!.z).toBeLessThan(discs[1]!.z); // heaviest nearer the collar
    expect(discs[0]!.color).toBe("#2f6fdb"); // 45 lb = blue, same as the plate calculator
    expect(discs[0]!.labelNum).toBe("45");
    expect(discs[0]!.labelUnit).toBe("lb");
    expect(discs[0]!.labelInk).toBe("light");
    expect(loadingKey(loading, "lb")).toBe("lb:0:45,45");
  });

  it("stamps kilograms on plate faces when the gym is metric", () => {
    // 100 on a 20 kg bar → 40 per side → 20 + 20 (no small change plates).
    const discs = barDiscs(
      loadBar(100, 20, [
        { weight: 20, count: 4 },
        { weight: 10, count: 2 },
      ]),
      "kg",
      false,
    );
    expect(discs.map((d) => d.labelNum)).toEqual(["20", "20"]);
    expect(discs.map((d) => d.labelUnit)).toEqual(["kg", "kg"]);
    expect(sleeveStack([10], "kg", 0.5)[0]).toMatchObject({ labelNum: "10", labelUnit: "kg", labelInk: "dark" });
  });

  it("stamps 10 / 5 / 2.5 lb (and matching kg change plates) with dark ink on light faces", () => {
    const lb = sleeveStack([10, 5, 2.5], "lb", 0.5);
    expect(lb.map((d) => d.labelNum)).toEqual(["10", "5", "2.5"]);
    expect(lb.map((d) => d.labelInk)).toEqual(["dark", "light", "dark"]); // white, black, silver
    const kg = sleeveStack([5, 2.5, 1.25], "kg", 0.5);
    expect(kg.map((d) => d.labelNum)).toEqual(["5", "2.5", "1.25"]);
    expect(kg.map((d) => d.labelInk)).toEqual(["dark", "light", "dark"]); // white, black, silver
  });

  it("leaves only the tiniest change plates unlabelled (same cut-off as the 2D graphic)", () => {
    const discs = sleeveStack([25, 0.5], "kg", 0.5);
    expect(discs[0]).toMatchObject({ labelNum: "25", labelUnit: "kg" });
    expect(discs[1]!.labelNum).toBeUndefined();
  });

  it("colours decorative discs like competition plates and stamps logo weights", () => {
    expect(DECORATIVE.map((d) => d.color)).toEqual(["#d33b3b", "#2f6fdb", "#e7b416"]);
    expect(DECORATIVE.map((d) => d.labelNum)).toEqual(["25", "20", "15"]);
    expect(DECORATIVE.map((d) => d.labelInk)).toEqual(["light", "light", "dark"]); // yellow needs dark ink
  });

  // Melvin, 2026-12-01: plates on the curl bar (and every sleeve) had visible gaps between them.
  it("stacks plates flush with no gap between faces", () => {
    const flush = (discs: readonly { z: number; w: number }[]) => {
      for (let i = 1; i < discs.length; i++) {
        const prevOuter = discs[i - 1]!.z + discs[i - 1]!.w / 2;
        const nextInner = discs[i]!.z - discs[i]!.w / 2;
        expect(nextInner).toBeCloseTo(prevOuter, 6);
      }
    };
    flush(DECORATIVE);
    flush(DECORATIVE_SMALL);
    flush(DECORATIVE_TRAP);
    flush(sleeveStack([45, 25, 10], "lb", 0.5));
    flush(barDiscs(loadBar(95, 45, LB), "lb", true));
  });

  it("draws an empty bar as collars only (no discs)", () => {
    const loading = loadBar(45, 45, LB);
    expect(loading.perSide).toEqual([]);
    expect(barDiscs(loading, "lb", false)).toEqual([]);
    expect(trapDiscs(loading, "lb")).toEqual([]);
  });

  it("scales discs down for a small curl bar", () => {
    const loading = loadBar(65, 45, LB); // 10 lb each side
    const full = barDiscs(loading, "lb", false);
    const small = barDiscs(loading, "lb", true);
    expect(small).toHaveLength(full.length);
    expect(small[0]!.r).toBeCloseTo(full[0]!.r * 0.55, 5);
    expect(small[0]!.z).toBeLessThan(0.5);
  });

  it("puts landmine plates on one end as discs with thickness, heaviest first", () => {
    const loading = loadBar(135, 45, LB, true); // 90 on one end → two 45s
    expect(loading.oneEnd).toBe(true);
    expect(loading.perSide).toEqual([45, 45]);
    const size = discSize(45, "lb");
    expect(poleDiscs(loading, "lb")).toEqual([
      { r: size.r, w: size.w },
      { r: size.r, w: size.w },
    ]);
    expect(poleRadii(loading, "lb")).toEqual([size.r, size.r]);
    expect(size.color).toBe("#2f6fdb");
    expect(poleDiscs({ ...loading, perSide: [] }, "lb")).toEqual([]);
  });

  it("sizes heavier plates larger", () => {
    expect(discSize(45, "lb").r).toBeGreaterThan(discSize(10, "lb").r);
    expect(discSize(25, "kg").r).toBeGreaterThan(discSize(5, "kg").r);
  });

  it("caps the sleeve at eight discs", () => {
    const many = Array(12).fill(2.5);
    expect(sleeveStack(many, "lb", 0.5)).toHaveLength(8);
  });
});

describe("landmine pole discs", () => {
  it("always returns a fixed segment count so the 3D buffer stays sized", async () => {
    const { POLE_SEGMENTS, POLE_MAX_PLATES, poleSegments } = await import("./rig");
    const J = {
      handL: [0.2, 1.2, -0.05] as [number, number, number],
      handR: [0.2, 1.2, 0.05] as [number, number, number],
    };
    // minimal joints the pole reader needs (Proxy fills the rest)
    const joints = new Proxy(J, {
      get: (t, k) => (k in t ? t[k as keyof typeof J] : ([0, 0, 0] as [number, number, number])),
    }) as unknown as import("./rig").Joints;
    const none = poleSegments({ kind: "pole", from: [1.4, 0.03, 0], to: "hands", past: 0.08, plates: [] }, joints);
    const many = poleSegments(
      {
        kind: "pole",
        from: [1.4, 0.03, 0],
        to: "hands",
        past: 0.08,
        plates: [
          { r: 0.22, w: 0.05 },
          { r: 0.22, w: 0.05 },
          { r: 0.18, w: 0.035 },
        ],
      },
      joints,
    );
    expect(none).toHaveLength(POLE_SEGMENTS);
    expect(many).toHaveLength(POLE_SEGMENTS);
    // shaft (4) + per disc: two 16-seg rings + 8 thickness edges
    expect(POLE_SEGMENTS).toBe(4 + (16 + 16 + 8) * POLE_MAX_PLATES);
  });
});

describe("hex dumbbell size", () => {
  it("grows the head as the weight goes up", () => {
    const light = bellHeadSize(5, "lb");
    const mid = bellHeadSize(20, "lb");
    const heavy = bellHeadSize(70, "lb");
    expect(mid.r).toBeGreaterThan(light.r);
    expect(heavy.r).toBeGreaterThan(mid.r);
    expect(heavy.w).toBeGreaterThan(light.w);
    expect(heavy.handle).toBeGreaterThan(light.handle);
  });

  it("stops the handle at each head's inner face so chrome never enters the stamp", () => {
    for (const w of [5, 20, 45, 70, 100]) {
      const s = bellHeadSize(w, "lb");
      expect(s.handle / 2).toBeLessThanOrEqual(s.z - s.w / 2);
    }
  });

  it("stamps the weight number and unit", () => {
    expect(bellHeadSize(12.5, "kg")).toMatchObject({ labelNum: "12.5", labelUnit: "kg" });
    expect(bellHeadSize(45, "lb")).toMatchObject({ labelNum: "45", labelUnit: "lb" });
  });

  it("keys rebuilds on weight and unit, with a decorative default", () => {
    expect(decorativeBellWeight("kg")).toBe(10);
    expect(decorativeBellWeight("lb")).toBe(20);
    expect(bellKey(20, "lb")).toBe("lb:20");
    expect(bellKey(null, "kg")).toBe("d:kg");
    expect(bellKey(20, "lb")).not.toBe(bellKey(45, "lb"));
  });
});
