// The last value of a number the lifter saw on this device (delight pass, 2026-12-05), so a screen can count up
// from it to the new value, or say a season tier is new, once. Kept in localStorage under the personal
// `liftsmith.` prefix, so signing out wipes it (wipe.ts). Never synced: it's about this screen on this phone.

const KEY = "liftsmith.seen.";

/** The value seen last under `key`, or null when there is none (a first visit, private mode, no storage). */
export function seenCount(key: string): number | null {
  try {
    const raw = localStorage.getItem(KEY + key);
    if (raw === null) return null;
    const n = Number(raw);
    return Number.isFinite(n) ? n : null;
  } catch {
    return null;
  }
}

export function rememberCount(key: string, value: number) {
  try {
    localStorage.setItem(KEY + key, String(value));
  } catch {
    // No storage (private mode, a full disk): the number shows at once every time, which is fine.
  }
}

/**
 * Where a count-up starts: the value seen last when the number has grown since, otherwise the value itself
 * (nothing to count: a first visit, the same number, or one that went down after a deleted workout).
 */
export function countFrom(seen: number | null, value: number): number {
  return seen !== null && seen < value ? seen : value;
}

/** The tiers reached since the screen was last opened: none on a first visit at tier 0, or when nothing changed. */
export function tiersGained(seen: number | null, tier: number): number {
  return Math.max(0, tier - (seen ?? 0));
}
