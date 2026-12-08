import { describe, expect, it } from "vitest";

import { isLibraryId } from "@/server/routineLibrary";

import { decodeRoutine } from "./routineShare";
import { isFromLiftsmith } from "./routineLibrary";
import { LIBRARY_SEED_AUTHOR, librarySeedRows, seedLibraryId } from "./librarySeed";

describe("librarySeed", () => {
  it("builds 20–30 From Liftsmith days with real exercises and stable ids", () => {
    const rows = librarySeedRows();
    expect(rows.length).toBeGreaterThanOrEqual(20);
    expect(rows.length).toBeLessThanOrEqual(30);
    expect(new Set(rows.map((r) => r.id)).size).toBe(rows.length);
    expect(new Set(rows.map((r) => r.code)).size).toBe(rows.length);
    for (const r of rows) {
      expect(isLibraryId(r.id), r.key).toBe(true);
      expect(seedLibraryId(r.key)).toBe(r.id);
      expect(r.title.trim().length).toBeGreaterThan(3);
      expect(r.about.trim().length).toBeGreaterThan(12);
      expect(r.minutes).toBeGreaterThanOrEqual(5);
      const decoded = decodeRoutine(r.code);
      expect(decoded?.items.length, r.key).toBeGreaterThan(0);
      expect(isFromLiftsmith({ by: LIBRARY_SEED_AUTHOR })).toBe(true);
    }
  });
});
