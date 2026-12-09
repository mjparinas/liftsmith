// Upserts checked-in promo codes (COMEBACK, etc.) so the admin Codes tab shows them live.
import { PROMO_SEED_ROWS, type PromoSeedRow } from "@/lib/promoSeed";

import { saveCreator, type CreatorInput } from "./creators";

export type PromoSeedResult = { upserted: number; total: number };

function toInput(row: PromoSeedRow): CreatorInput {
  return {
    code: row.code,
    kind: "promo",
    name: row.name,
    contact: null,
    rate: 0,
    months: 12,
    active: true,
    note: row.note,
    trialDays: null,
    offering: row.offering,
    endsAt: null,
    maxUses: null,
  };
}

/** Inserts or refreshes every promo seed row. Safe to run daily from the admin cron. */
export async function ensurePromoSeed(now = Date.now(), rows: readonly PromoSeedRow[] = PROMO_SEED_ROWS): Promise<PromoSeedResult> {
  for (const row of rows) await saveCreator(toInput(row), now);
  return { upserted: rows.length, total: rows.length };
}
