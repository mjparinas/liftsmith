import { beforeEach, describe, expect, it } from "vitest";

import { LIBRARY_SEED_ACCOUNT, LIBRARY_SEED_AUTHOR, librarySeedRows } from "@/lib/librarySeed";

import { query, resetDb } from "./db";
import { ensureLibrarySeed } from "./librarySeed";
import { browseLibrary } from "./routineLibrary";

describe("ensureLibrarySeed", () => {
  beforeEach(async () => {
    await resetDb();
  });

  it("upserts seed rows under Liftsmith and is idempotent", async () => {
    const first = await ensureLibrarySeed(1_700_000_000_000);
    expect(first.total).toBeGreaterThanOrEqual(20);
    expect(first.upserted).toBe(first.total);

    const listed = await browseLibrary(null, { sort: "new" });
    const ours = listed.filter((r) => r.by === LIBRARY_SEED_AUTHOR);
    expect(ours.length).toBe(first.total);
    expect(ours.every((r) => r.by.toLowerCase() === "liftsmith")).toBe(true);

    const second = await ensureLibrarySeed(1_700_000_000_100);
    expect(second.upserted).toBe(second.total);

    const [n] = await query<{ c: number }>("SELECT COUNT(*) AS c FROM library_routines WHERE account_id = ?", [
      LIBRARY_SEED_ACCOUNT,
    ]);
    expect(Number(n?.c)).toBe(librarySeedRows().length);
  });
});
