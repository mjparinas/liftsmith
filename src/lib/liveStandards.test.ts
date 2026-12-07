import { afterEach, describe, expect, it, vi } from "vitest";

import { currentMedians, parseMedians, refreshLiveStandards, standardsUrl } from "./liveStandards";

describe("parseMedians", () => {
  it("keeps dense weight-band cells and drops the rest", () => {
    const cells = parseMedians([
      { lift: "bench-press", sex: "male", band: 80, n: 30, p50: 100 },
      { lift: "bench-press", sex: "male", band: 0, n: 80, p50: 90 },
      { lift: "bench-press", sex: "female", band: 60, n: 12, p50: 40 },
      { lift: "curl", sex: "male", band: 80, n: 40, p50: 40 },
      { lift: "deadlift", sex: "nope", band: 80, n: 40, p50: 180 },
      null,
    ]);
    expect(cells).toEqual([{ lift: "bench-press", sex: "male", band: 80, n: 30, p50: 100 }]);
    expect(parseMedians({})).toBeNull();
    expect(parseMedians([])).toEqual([]);
  });
});

describe("refreshLiveStandards", () => {
  afterEach(() => {
    localStorage.clear();
    vi.unstubAllGlobals();
  });

  it("caches a good answer and ignores a later failure", async () => {
    const store = new Map<string, string>();
    vi.stubGlobal("localStorage", {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => store.set(k, v),
      clear: () => store.clear(),
    });
    const cell = { lift: "back-squat", sex: "female", band: 60, n: 40, p50: 85 };
    const get = vi.fn<typeof fetch>(async () => new Response(JSON.stringify({ cells: [cell] }), { status: 200 }));
    expect(await refreshLiveStandards(get)).toBe(true);
    expect(get.mock.calls[0]![0]).toBe(standardsUrl());
    expect(currentMedians()).toEqual([cell]);
    get.mockResolvedValueOnce(new Response("no", { status: 503 }));
    expect(await refreshLiveStandards(get)).toBe(false);
    expect(currentMedians()).toEqual([cell]);
  });
});
