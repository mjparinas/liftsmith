// Upserts the checked-in Official library seed so `/routines/` can index and the app's From Liftsmith filter has rows.
// docs/decisions/routine-library.md; named-program discovery Phase B.
import {
  LIBRARY_SEED_ACCOUNT,
  LIBRARY_SEED_AUTHOR,
  librarySeedRows,
  type LibrarySeedRow,
} from "@/lib/librarySeed";

import { batch, query, run } from "./db";
import { forgetLibraryCache } from "./routineLibrary";

export type SeedResult = { upserted: number; total: number };

async function upsertRow(row: LibrarySeedRow, now: number): Promise<boolean> {
  const existing = await query<{ id: string; account_id: string }>("SELECT id, account_id FROM library_routines WHERE id = ?", [row.id]);
  if (existing[0] && existing[0].account_id !== LIBRARY_SEED_ACCOUNT) {
    // Never overwrite a real lifter's routine that somehow collided on id.
    return false;
  }
  if (existing[0]) {
    await run(
      `UPDATE library_routines SET code = ?, title = ?, about = ?, goal = ?, level = ?, equipment = ?, minutes = ?,
         show_name = 1, author = ?, hidden = 0, updated_at = ? WHERE id = ? AND account_id = ?`,
      [
        row.code,
        row.title,
        row.about,
        row.goal,
        row.level,
        row.equipment,
        row.minutes,
        LIBRARY_SEED_AUTHOR,
        now,
        row.id,
        LIBRARY_SEED_ACCOUNT,
      ],
    );
    return true;
  }
  await run(
    `INSERT INTO library_routines (id, account_id, code, title, about, goal, level, equipment, minutes, show_name, author, saves, star_sum,
       ratings, hidden, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, 0, 0, 0, 0, ?, ?)`,
    [
      row.id,
      LIBRARY_SEED_ACCOUNT,
      row.code,
      row.title,
      row.about,
      row.goal,
      row.level,
      row.equipment,
      row.minutes,
      LIBRARY_SEED_AUTHOR,
      now,
      now,
    ],
  );
  return true;
}

/** Inserts or refreshes every seed row. Safe to run daily from the admin cron. */
export async function ensureLibrarySeed(now = Date.now(), rows: LibrarySeedRow[] = librarySeedRows()): Promise<SeedResult> {
  let upserted = 0;
  for (const row of rows) {
    if (await upsertRow(row, now)) upserted += 1;
  }
  // Drop seed rows that were removed from the catalogue (only our account).
  const keep = new Set(rows.map((r) => r.id));
  const live = await query<{ id: string }>("SELECT id FROM library_routines WHERE account_id = ?", [LIBRARY_SEED_ACCOUNT]);
  const stale = live.map((r) => r.id).filter((id) => !keep.has(id));
  if (stale.length) {
    await batch(
      stale.flatMap((id) => [
        { sql: "DELETE FROM library_ratings WHERE routine_id = ?", args: [id] },
        { sql: "DELETE FROM library_saves WHERE routine_id = ?", args: [id] },
        { sql: "DELETE FROM library_routines WHERE id = ? AND account_id = ?", args: [id, LIBRARY_SEED_ACCOUNT] },
      ]),
    );
  }
  forgetLibraryCache();
  return { upserted, total: rows.length };
}
