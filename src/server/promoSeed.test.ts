import { describe, expect, it } from "vitest";

import { COMEBACK_PROMO_CODE } from "@/lib/promoSeed";

import { loadCreators } from "./creators";
import { resetDb } from "./db";
import { ensurePromoSeed } from "./promoSeed";

describe("promo seed", () => {
  it("upserts COMEBACK as a live promo code", async () => {
    await resetDb();
    await ensurePromoSeed();
    const { rows } = await loadCreators();
    expect(rows.find((r) => r.code === COMEBACK_PROMO_CODE)).toMatchObject({
      kind: "promo",
      name: "Paid Pro comeback",
      offering: "comeback",
      rate: 0,
      active: true,
    });
    await ensurePromoSeed();
    const again = await loadCreators();
    expect(again.rows.filter((r) => r.code === COMEBACK_PROMO_CODE)).toHaveLength(1);
  });
});
