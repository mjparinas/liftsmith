import { describe, expect, it } from "vitest";

import {
  dotsToolQuery,
  oneRmToolQuery,
  plateToolQuery,
  stripUtm,
  tdeeToolQuery,
  type ToolQuerySpec,
  warmupToolQuery,
} from "./toolQuery";

function params<T>(spec: ToolQuerySpec<T>, state: T) {
  const out = new URLSearchParams();
  spec.serialize(state, out);
  return out;
}

describe("toolQuery", () => {
  it("omits defaults for a clean plate URL", () => {
    expect(params(plateToolQuery, plateToolQuery.defaults).toString()).toBe("");
    const custom = plateToolQuery.parse(new URLSearchParams("u=lb&w=200&b=35"));
    expect(custom.unit).toBe("lb");
    expect(custom.target).toBe("200");
    const q = params(plateToolQuery, custom);
    expect(q.get("u")).toBe("lb");
    expect(q.get("w")).toBe("200");
    expect(q.get("b")).toBe("35");
  });

  it("round-trips plate plates turned off", () => {
    const p = new URLSearchParams("off=25,10");
    const state = plateToolQuery.parse(p);
    expect(state.off).toEqual([25, 10]);
    expect(params(plateToolQuery, state).get("off")).toBe("25,10");
  });

  it("round-trips one-rep max inputs", () => {
    const p = new URLSearchParams("w=140&r=8&rir=2&u=lb");
    const state = oneRmToolQuery.parse(p);
    expect(state).toMatchObject({ unit: "lb", weight: "140", reps: "8", rir: 2 });
    expect(params(oneRmToolQuery, state).toString()).toBe("u=lb&w=140&r=8&rir=2");
  });

  it("round-trips warm-up lift and weight", () => {
    const state = warmupToolQuery.parse(new URLSearchParams("l=deadlift&w=180"));
    expect(state.lift).toBe("deadlift");
    expect(params(warmupToolQuery, state).toString()).toBe("l=deadlift&w=180");
  });

  it("round-trips TDEE with metric and activity", () => {
    const state = tdeeToolQuery.parse(new URLSearchParams("kg=90&act=heavy&bf=18"));
    expect(state.kg).toBe(90);
    expect(state.activity).toBe("heavy");
    expect(state.fat).toBe(18);
    const q = params(tdeeToolQuery, state);
    expect(q.get("kg")).toBe("90");
    expect(q.get("act")).toBe("heavy");
    expect(q.get("bf")).toBe("18");
  });

  it("round-trips DOTS totals", () => {
    const state = dotsToolQuery.parse(new URLSearchParams("sq=150&bn=100&dl=200&sx=f"));
    expect(state.lifts).toEqual(["150", "100", "200"]);
    expect(state.sex).toBe("female");
    expect(params(dotsToolQuery, state).get("sx")).toBe("f");
  });

  it("strips utm params from a URL", () => {
    const url = new URL("https://www.getliftsmith.com/tools/plate-calculator/?w=120&utm_source=embed&utm_medium=widget");
    stripUtm(url);
    expect(url.search).toBe("?w=120");
  });
});