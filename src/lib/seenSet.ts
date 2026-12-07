// What the lifter has already seen on this device, as a set of names (delight pass, 2026-12-07): badge tiers earned
// and season challenges done, so Awards and the Season screen can mark what's new since the last visit, once. Kept in
// localStorage under the personal `liftsmith.` prefix like seenCount.ts, so signing out wipes it. Never synced.

const KEY = "liftsmith.seen.";

/** The names seen under `key`, or null when there are none yet (a first visit, private mode, no storage). */
export function seenSet(key: string): Set<string> | null {
  try {
    const raw = localStorage.getItem(KEY + key);
    if (raw === null) return null;
    const list: unknown = JSON.parse(raw);
    return Array.isArray(list) ? new Set(list.filter((x): x is string => typeof x === "string")) : null;
  } catch {
    return null;
  }
}

export function rememberSet(key: string, values: Iterable<string>) {
  try {
    localStorage.setItem(KEY + key, JSON.stringify([...new Set(values)]));
  } catch {
    // No storage: nothing is ever marked new, which is fine.
  }
}

/** The names in `now` that weren't seen. None on a first visit (null), so everything already earned stays quiet. */
export function freshSince(seen: ReadonlySet<string> | null, now: Iterable<string>): Set<string> {
  const out = new Set<string>();
  if (!seen) return out;
  for (const v of now) if (!seen.has(v)) out.add(v);
  return out;
}

/** One name per badge tier reached ("workouts.1", "workouts.2"), so a higher tier of a known badge is new too. */
export function badgeTierKeys(list: readonly { id: string; level: number }[]): string[] {
  return list.flatMap((a) => Array.from({ length: a.level }, (_, i) => `${a.id}.${i + 1}`));
}

/** Badges whose highest tier wasn't seen before. */
export function newBadgeIds(seen: ReadonlySet<string> | null, list: readonly { id: string; level: number }[]): Set<string> {
  const fresh = freshSince(
    seen,
    list.filter((a) => a.level > 0).map((a) => `${a.id}.${a.level}`),
  );
  return new Set([...fresh].map((k) => k.slice(0, k.lastIndexOf("."))));
}
