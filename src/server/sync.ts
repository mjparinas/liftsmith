// Event sync (AGENTS.md "Sync"). Each device pushes what it wrote since its last sync and pulls what other
// devices wrote, by cursor. Events are immutable and keyed by id, so pushing twice adds nothing and the order
// of arrival doesn't matter; a deleted event becomes a tombstone that every device applies. The profile and
// each gym are records, last write wins on updatedAt.
import { batch, query } from "./db";

export const MAX_EVENTS = 1000;
export const PAGE = 500;
export const MAX_BODY = 3_500_000;
/** Storage per account. A lifter training five times a week writes about 10,000 events (3 MB) a year, so
 *  these only stop abuse; nobody training for real gets near them. Tombstones count as events. */
export const QUOTA = { events: 200_000, bytes: 50_000_000, /** the profile plus gyms */ records: 200 };
export type Quota = typeof QUOTA;

/** The push would take the account past its storage quota. Nothing from the request is stored. */
export class SyncFull extends Error {
  constructor() {
    super("full");
  }
}

export interface Rec {
  key: string;
  /** null for a removed gym. */
  value: unknown | null;
  updatedAt: number;
}

export interface SyncRequest {
  cursor: number;
  events: { id: string; at: number }[];
  deleted: string[];
  records: Rec[];
  /** The device's first sync for this account: the account's profile wins over the device's. */
  first: boolean;
}

export interface SyncResponse {
  cursor: number;
  events: unknown[];
  deleted: string[];
  records: Rec[];
  more: boolean;
}

const KEY_RE = /^(profile|gym:[\w-]{1,80})$/;
const ID_RE = /^[\w.:-]{1,120}$/;

export function checkSync(raw: unknown): { ok: true; body: SyncRequest } | { ok: false; error: string } {
  if (!raw || typeof raw !== "object") return { ok: false, error: "Bad request" };
  const r = raw as Record<string, unknown>;
  const cursor = Number(r.cursor ?? 0);
  if (!Number.isInteger(cursor) || cursor < 0) return { ok: false, error: "Bad cursor" };
  const events = Array.isArray(r.events) ? r.events : [];
  const deleted = Array.isArray(r.deleted) ? r.deleted : [];
  const records = Array.isArray(r.records) ? r.records : [];
  if (events.length > MAX_EVENTS || deleted.length > MAX_EVENTS || records.length > 100) return { ok: false, error: "Too many" };
  for (const e of events) {
    const ev = e as { id?: unknown; at?: unknown; type?: unknown };
    if (
      !ev ||
      typeof ev !== "object" ||
      typeof ev.id !== "string" ||
      !ID_RE.test(ev.id) ||
      typeof ev.at !== "number" ||
      typeof ev.type !== "string"
    )
      return { ok: false, error: "Bad event" };
  }
  if (deleted.some((d) => typeof d !== "string" || !ID_RE.test(d))) return { ok: false, error: "Bad delete" };
  for (const x of records) {
    const rec = x as Partial<Rec>;
    if (!rec || typeof rec.key !== "string" || !KEY_RE.test(rec.key) || typeof rec.updatedAt !== "number" || rec.value === undefined)
      return { ok: false, error: "Bad record" };
    if (rec.key === "profile" && rec.value === null) return { ok: false, error: "Bad record" };
  }
  return {
    ok: true,
    body: {
      cursor,
      events: events as SyncRequest["events"],
      deleted: deleted as string[],
      records: records as Rec[],
      first: r.first === true,
    },
  };
}

/** How long a kept count of an account's events (sync_usage) stands before it's counted again. */
export const USAGE_RECOUNT_MS = 24 * 60 * 60_000;
/** Within this share of the quota the events are counted afresh, so the limit itself is exact. */
const USAGE_NEAR = 0.9;

type Usage = { events: number; bytes: number; at: number };

/**
 * Throws SyncFull when storing this push would take the account past its quota, and returns the account's usage after
 * it (to keep in sync_usage) when the push adds events. Counting every event the account has on each push read its
 * whole history every time a set was logged, and Turso bills each row read (2026-11-16), so the count is kept in
 * sync_usage, raised by each push, and counted afresh once a day or when the account nears the limit. The kept count
 * only ever runs high (an event the account already had still adds), so it never lets a push past the quota.
 * Parallel pushes can each pass the check, so the account can end up over by at most a few pushes (1,000 events
 * each); fine for a limit that's about abuse, not billing.
 */
async function checkQuota(accountId: string, req: SyncRequest, quota: Quota, now: number): Promise<Usage | null> {
  const adds = req.events.length + req.deleted.length;
  let after: Usage | null = null;
  if (adds) {
    const incoming = req.events.reduce((n, e) => n + JSON.stringify(e).length, 0);
    const [kept] = await query<Usage>("SELECT events, bytes, at FROM sync_usage WHERE account_id = ?", [accountId]);
    let use: Usage | undefined = kept && { events: Number(kept.events), bytes: Number(kept.bytes), at: Number(kept.at) };
    const near = (u: Usage) => u.events + adds > quota.events * USAGE_NEAR || u.bytes + incoming > quota.bytes * USAGE_NEAR;
    if (!use || now - use.at >= USAGE_RECOUNT_MS || near(use)) {
      const [c] = await query<{ n: number; bytes: number }>(
        "SELECT COUNT(*) AS n, COALESCE(SUM(LENGTH(body)), 0) AS bytes FROM sync_events WHERE account_id = ?",
        [accountId],
      );
      use = { events: Number(c?.n ?? 0), bytes: Number(c?.bytes ?? 0), at: now };
    }
    if (use.events + adds > quota.events || use.bytes + incoming > quota.bytes) throw new SyncFull();
    after = { events: use.events + adds, bytes: use.bytes + incoming, at: use.at };
  }
  if (req.records.length) {
    const keys = new Set(
      (await query<{ key: string }>("SELECT key FROM sync_records WHERE account_id = ?", [accountId])).map((r) => r.key),
    );
    const fresh = new Set(req.records.map((r) => r.key).filter((k) => !keys.has(k)));
    if (keys.size + fresh.size > quota.records) throw new SyncFull();
  }
  return after;
}

export async function sync(
  accountId: string,
  session: string,
  req: SyncRequest,
  quota: Quota = QUOTA,
  now = Date.now(),
): Promise<SyncResponse> {
  const usage = await checkQuota(accountId, req, quota, now);
  const stmts: { sql: string; args: (string | number | null)[] }[] = [];
  // New events. An id the account already has (or deleted) is left alone, so a tombstone is never undone.
  for (const e of req.events) {
    stmts.push({
      sql: "INSERT OR IGNORE INTO sync_events (account_id, id, at, body, session) VALUES (?, ?, ?, ?, ?)",
      args: [accountId, e.id, e.at, JSON.stringify(e), session],
    });
  }
  // Deletes: a tombstone gets a new seq, so devices that already pulled the event see the delete.
  // OR IGNORE so two devices tombstoning the same id can't fail the whole batch on a unique clash.
  for (const id of req.deleted) {
    stmts.push({ sql: "DELETE FROM sync_events WHERE account_id = ? AND id = ?", args: [accountId, id] });
    stmts.push({
      sql: "INSERT OR IGNORE INTO sync_events (account_id, id, at, body, session) VALUES (?, ?, 0, NULL, ?)",
      args: [accountId, id, session],
    });
  }
  if (usage)
    stmts.push({
      sql: `INSERT INTO sync_usage (account_id, events, bytes, at) VALUES (?, ?, ?, ?)
            ON CONFLICT(account_id) DO UPDATE SET events = excluded.events, bytes = excluded.bytes, at = excluded.at`,
      args: [accountId, usage.events, usage.bytes, usage.at],
    });
  if (stmts.length) await batch(stmts);

  // Records: keep whichever is newer. On a device's first sync the account's profile wins.
  const have = new Map(
    (
      await query<{ key: string; body: string | null; updated_at: number }>(
        "SELECT key, body, updated_at FROM sync_records WHERE account_id = ?",
        [accountId],
      )
    ).map((r) => [String(r.key), r]),
  );
  const writes = [];
  for (const r of req.records) {
    // A profile that never finished setup (a new install signing in on its welcome screen, from an app version older
    // than this rule) is never stored, so it can't replace the account's real one or stand in for it.
    if (r.key === "profile" && !(r.value as { onboarded?: unknown } | null)?.onboarded) continue;
    const cur = have.get(r.key);
    if (cur && (Number(cur.updated_at) >= r.updatedAt || (req.first && r.key === "profile"))) continue;
    const body = r.value === null ? null : JSON.stringify(r.value);
    writes.push({
      sql: "INSERT INTO sync_records (account_id, key, body, updated_at) VALUES (?, ?, ?, ?) ON CONFLICT(account_id, key) DO UPDATE SET body = excluded.body, updated_at = excluded.updated_at WHERE excluded.updated_at > sync_records.updated_at",
      args: [accountId, r.key, body, r.updatedAt],
    });
    if (r.key === "profile" && r.value && typeof r.value === "object") {
      const year = (r.value as { birthYear?: unknown }).birthYear;
      if (typeof year === "number" && Number.isFinite(year) && new Date(now).getUTCFullYear() - year < 18)
        writes.push({ sql: "UPDATE social_profiles SET public = 0, home_gym = '' WHERE account_id = ?", args: [accountId] });
    }
    have.set(r.key, { key: r.key, body, updated_at: r.updatedAt });
  }
  if (writes.length) await batch(writes);

  // Pull: what this account has past the cursor, less what this session wrote itself.
  const rows = await query<{ seq: number; id: string; body: string | null; session: string | null }>(
    "SELECT seq, id, body, session FROM sync_events WHERE account_id = ? AND seq > ? ORDER BY seq LIMIT ?",
    [accountId, req.cursor, PAGE],
  );
  const events: unknown[] = [];
  const deleted: string[] = [];
  for (const r of rows) {
    if (r.session === session) continue;
    if (r.body == null) deleted.push(String(r.id));
    else events.push(JSON.parse(String(r.body)));
  }
  const cursor = rows.length ? Number(rows[rows.length - 1].seq) : req.cursor;
  const records: Rec[] = [...have.values()].map((r) => ({
    key: String(r.key),
    value: r.body == null ? null : JSON.parse(String(r.body)),
    updatedAt: Number(r.updated_at),
  }));
  return { cursor, events, deleted, records, more: rows.length === PAGE };
}
