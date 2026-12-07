import type { SessionSummary } from "./derive";
import { monthChallenge, monthValue, type MonthProgress } from "./monthly";

// The monthly challenge's finishing moment (delight pass, 2026-12-07): which workout finished a month, for the Done
// screen, worked out from the sessions like the rest of monthly.ts, never stored.

type Session = Pick<SessionSummary, "sessionId" | "start" | "sets" | "seconds">;

/** The month this workout finished (its challenge reached with it and not without it), or null. */
export function monthJustFinished(sessions: readonly Session[], sessionId: string): MonthProgress | null {
  const s = sessions.find((x) => x.sessionId === sessionId);
  if (!s) return null;
  const ch = monthChallenge(s.start);
  const value = monthValue(sessions, ch);
  const before = monthValue(
    sessions.filter((x) => x.sessionId !== sessionId),
    ch,
  );
  return value >= ch.goal && before < ch.goal ? { ...ch, value, done: true } : null;
}
