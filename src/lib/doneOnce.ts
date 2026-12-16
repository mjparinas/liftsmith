// Whether this workout's Done screen has already celebrated on this device (2026-12-14).
// Leaving for Season, cool-down, Awards or anywhere else and coming back must not replay the voice,
// confetti, haptics or unopened crates. Kept under the personal `liftsmith.` prefix, so signing out
// wipes it (wipe.ts). Never synced: it's about this screen on this phone.

import { UNLOCKS, type UnlockId } from "./unlocks";

const CELEBRATE = "liftsmith.doneCelebrate";
const UNLOCKED = "liftsmith.doneUnlocks";
const AUTO_POSTED = "liftsmith.doneAutoPosted";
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

/**
 * What this session's Done screen showed under "New for you", once worked out. Done raises `reveal.peak` straight
 * after, so working it out again on a remount (back from Awards or Season) would find nothing new and the card would
 * vanish. Null when this session hasn't been worked out on this device yet. One session at a time, like the celebration.
 */
export function doneUnlocks(sessionId: string): UnlockId[] | null {
  try {
    const raw = localStorage.getItem(UNLOCKED);
    if (raw === null) return null;
    const v: unknown = JSON.parse(raw);
    if (!v || typeof v !== "object" || (v as { s?: unknown }).s !== sessionId) return null;
    const ids = (v as { ids?: unknown }).ids;
    if (!Array.isArray(ids)) return null;
    const known = new Set<string>(UNLOCKS.map((u) => u.id));
    return ids.filter((x): x is UnlockId => typeof x === "string" && known.has(x));
  } catch {
    return null;
  }
}

/** Remember what "New for you" showed for this session, so a remount shows the same. */
export function markDoneUnlocks(sessionId: string, ids: readonly UnlockId[]): void {
  try {
    localStorage.setItem(UNLOCKED, JSON.stringify({ s: sessionId, ids }));
  } catch {
    // No storage: a remount may lose the card, as before.
  }
}

/**
 * True once Done has posted this session to Friends on its own (Settings' auto-post). Kept after Unpost, so leaving
 * Done and coming back doesn't post it again behind the lifter's back. One session at a time.
 */
export function doneAutoPosted(sessionId: string): boolean {
  try {
    return localStorage.getItem(AUTO_POSTED) === sessionId;
  } catch {
    return false;
  }
}

/** Remember that this session was auto-posted (marked before the post goes out, so two mounts can't both post). */
export function markDoneAutoPosted(sessionId: string): void {
  try {
    localStorage.setItem(AUTO_POSTED, sessionId);
  } catch {
    // No storage: a remount after Unpost may post again, as before.
  }
}
