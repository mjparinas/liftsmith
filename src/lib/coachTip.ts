// First-show tip for Liftsmith coach (Impeccable onboard): once after the awards unlock, point the lifter at Ask
// so the aha is a real try prompt and a confirm card — not a tour. Kept on this device; signing out wipes it.

const KEY = "liftsmith.coachTip";

export type CoachTipState = {
  /** True once the tip was dismissed, Ask was used, or the chat already has a message. */
  seen: boolean;
};

export function loadCoachTip(): CoachTipState {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? "null") as CoachTipState | null;
    if (v && typeof v.seen === "boolean") return v;
  } catch {}
  return { seen: false };
}

export function saveCoachTip(s: CoachTipState) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {}
}

/** Mark the tip done so it never returns on this device. */
export function markCoachTipSeen() {
  saveCoachTip({ seen: true });
}

/** Whether the first-show tip should appear (coach is on, never dismissed, chat still empty). */
export function showCoachTip(opts: { coachOn: boolean; hasMessages: boolean }): boolean {
  if (!opts.coachOn || opts.hasMessages) return false;
  return !loadCoachTip().seen;
}
