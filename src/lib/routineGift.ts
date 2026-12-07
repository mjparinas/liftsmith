// Shared workouts credit the giver (delight pass, 2026-12-07; docs/decisions/friends.md "Credit for a shared workout").
// A routine saved from a friend's sent workout or feed post keeps who gave it, on this device (the routine itself
// carries no giver, and a share code never does). Finishing a workout made from it sends the giver one Activity line,
// "<name> trained your workout" (src/server/social.ts trainedGift): mutual friends only, nobody under 18 on either side,
// at most once a routine a day. Kept under the personal `liftsmith.` prefix, so signing out wipes it. Never synced.
import { readAccount } from "./auth";
import { social, socialOn } from "./social";
import type { AppEvent } from "./types";

export interface Giver {
  handle: string;
  name: string;
}

const GIVERS = "liftsmith.routineGivers";
const SENT = "liftsmith.routineCredits";
/** Givers kept: a lifter has at most a few dozen routines (MAX_ROUTINES), so this never drops a live one. */
const KEEP = 100;
const DAY = 86_400_000;

/** Who handed over a routine code just before its preview opened (a post's Do this workout, an Activity row). */
const pending = new Map<string, Giver>();

export function noteGiver(code: string, giver: Giver) {
  if (code && giver.handle) pending.set(code, { handle: giver.handle, name: giver.name });
}

export const pendingGiver = (code: string | undefined): Giver | null => (code ? (pending.get(code) ?? null) : null);

function read<T>(key: string): Record<string, T> {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(key) ?? "{}");
    return raw && typeof raw === "object" && !Array.isArray(raw) ? (raw as Record<string, T>) : {};
  } catch {
    return {};
  }
}

function write(key: string, value: Record<string, unknown>) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // No storage: the credit simply doesn't go out.
  }
}

/** Keeps the giver with a routine just saved. */
export function saveGiver(routineId: string, giver: Giver, now = Date.now()) {
  const all = read<Giver & { at: number }>(GIVERS);
  all[routineId] = { handle: giver.handle, name: giver.name, at: now };
  const ids = Object.keys(all).sort((a, b) => (all[b]?.at ?? 0) - (all[a]?.at ?? 0));
  for (const id of ids.slice(KEEP)) delete all[id];
  write(GIVERS, all);
}

export function giverOf(routineId: string | undefined): Giver | null {
  if (!routineId) return null;
  const g = read<Giver>(GIVERS)[routineId];
  return g && typeof g.handle === "string" && g.handle ? { handle: g.handle, name: String(g.name ?? "") } : null;
}

/**
 * What to credit for a finished session: the giver of the routine it was made from, once that routine has a logged
 * set, and not already sent today from this device. Null when there's nothing to send.
 */
export function creditFor(
  events: readonly AppEvent[],
  sessionId: string,
  now = Date.now(),
): { handle: string; routine: string; key: string } | null {
  const start = events.find((e) => e.type === "sessionStart" && e.sessionId === sessionId);
  const routine = start?.type === "sessionStart" ? start.routine : undefined;
  const giver = giverOf(routine);
  if (!routine || !giver) return null;
  if (!events.some((e) => e.type === "set" && e.sessionId === sessionId)) return null;
  const key = `${routine}:${Math.floor(now / DAY)}`;
  if (read<number>(SENT)[key]) return null;
  return { handle: giver.handle, routine, key };
}

/**
 * Call when a workout finishes: tells the giver of the routine it came from (if any). Quiet on every failure (offline,
 * not in Friends, no longer mutual friends); the server keeps it to once a routine a day whatever the device says.
 */
export async function creditGiver(events: readonly AppEvent[], sessionId: string, now = Date.now()): Promise<boolean> {
  if (!readAccount() || !socialOn()) return false;
  const c = creditFor(events, sessionId, now);
  if (!c) return false;
  try {
    await social("trainedGift", { handle: c.handle, routine: c.routine });
  } catch {
    return false;
  }
  const sent = read<number>(SENT);
  sent[c.key] = now;
  // Yesterday's keys aren't needed again.
  for (const k of Object.keys(sent)) if ((sent[k] ?? 0) < now - 2 * DAY) delete sent[k];
  write(SENT, sent);
  return true;
}
