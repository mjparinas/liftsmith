// Tables for the Friends delight pass (docs/decisions/friends.md): one-tap replies to a friend's check-in, and the
// "trained your workout" line a giver gets when a friend finishes a routine they shared. Made on first use, like
// remindersDb.ts, and made again if a fresh database (a test's resetDb) doesn't have them yet.
import { batch } from "./db";

export const DELIGHT_SCHEMA = [
  // A reply to a check-in (CHECKIN_REPLIES), one per check-in: from the friend who got it, to the one who checked in.
  `CREATE TABLE IF NOT EXISTS checkin_replies (
    checkin_id TEXT PRIMARY KEY,
    from_id TEXT NOT NULL,
    to_id TEXT NOT NULL,
    reply TEXT NOT NULL,
    created_at INTEGER NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS checkin_replies_to ON checkin_replies (to_id, created_at)`,
  `CREATE INDEX IF NOT EXISTS checkin_replies_from ON checkin_replies (from_id)`,
  // A friend finished a workout made from a routine `to_id` gave them: at most one a routine a day.
  `CREATE TABLE IF NOT EXISTS routine_credits (
    from_id TEXT NOT NULL,
    to_id TEXT NOT NULL,
    routine TEXT NOT NULL,
    day INTEGER NOT NULL,
    created_at INTEGER NOT NULL,
    PRIMARY KEY (from_id, to_id, routine, day)
  )`,
  `CREATE INDEX IF NOT EXISTS routine_credits_to ON routine_credits (to_id, created_at)`,
];

/** The schema as batch statements, so a list of deletes can carry it and never fail on a missing table. */
export const delightSchemaStatements = () => DELIGHT_SCHEMA.map((sql) => ({ sql, args: [] as string[] }));

let made: Promise<void> | null = null;

function ensure(): Promise<void> {
  made ??= batch(delightSchemaStatements()).catch((e: unknown) => {
    made = null;
    throw e;
  });
  return made;
}

const MISSING = /no such table: (checkin_replies|routine_credits)/;

/** Runs `fn` with the tables in place; a database made since they were (tests reset it) gets them and one retry. */
export async function withDelight<T>(fn: () => Promise<T>): Promise<T> {
  await ensure();
  try {
    return await fn();
  } catch (e) {
    if (!(e instanceof Error) || !MISSING.test(e.message)) throw e;
    made = null;
    await ensure();
    return fn();
  }
}
