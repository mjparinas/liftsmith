// Whether this workout's Done screen has already celebrated on this device (2026-12-14).
// Leaving for Season, cool-down, Awards or anywhere else and coming back must not replay the voice,
// confetti, haptics or unopened crates. Kept under the personal `liftsmith.` prefix, so signing out
// wipes it (wipe.ts). Never synced: it's about this screen on this phone.

const CELEBRATE = "liftsmith.doneCelebrate";
const cratesKey = (sessionId: string) => `liftsmith.doneCrates.${sessionId}`;

/** True once this session's Done celebration has played on this device. */
export function doneCelebrated(sessionId: string): boolean {
  try {
    return localStorage.getItem(CELEBRATE) === sessionId;
  } catch {
    return false;
  }
}

/** Remember that this session's Done celebration has played (one session at a time is enough). */
export function markDoneCelebrated(sessionId: string): void {
  try {
    localStorage.setItem(CELEBRATE, sessionId);
  } catch {
    // No storage: each remount may celebrate again, which is fine.
  }
}

/** Prize keys (crate, level reward, mastery) already opened on Done for this session. */
export function doneOpenedCrates(sessionId: string): Set<string> {
  try {
    const raw = localStorage.getItem(cratesKey(sessionId));
    if (raw === null) return new Set();
    const list: unknown = JSON.parse(raw);
    return Array.isArray(list) ? new Set(list.filter((x): x is string => typeof x === "string")) : new Set();
  } catch {
    return new Set();
  }
}

/** Remember that a prize card was opened so a remount shows it open. */
export function markDoneCrateOpened(sessionId: string, key: string): void {
  try {
    const next = doneOpenedCrates(sessionId);
    if (next.has(key)) return;
    next.add(key);
    localStorage.setItem(cratesKey(sessionId), JSON.stringify([...next]));
  } catch {
    // No storage: crates reopen on remount.
  }
}
