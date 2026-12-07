// The Friends delight pass (docs/decisions/friends.md, delightful-extras.md): small pure rules behind the confirm-then-fade
// rows, the "friends now" card, invite pips, the team tablet's last set and the chat's newest bubble.
import type { MessageKey } from "@/locales/en";

import { CHECKIN_REPLIES, type CheckinReply } from "./socialTypes";
import type { TeamSessionState } from "./teamSession";

/** How long a followed, asked or accepted row stays with its tick before it fades away. */
export const CONFIRM_MS = 1000;
/** The fade after it; none in Lean mode or with reduced motion. */
export const FADE_MS = 300;

/** How long a just-saved routine keeps its ring in the list. */
export const SAVED_RING_MS = 1600;

/**
 * What two people can do once they follow each other, only what applies: workouts and challenges for everyone, check-ins
 * and crew-session tags only for adults (neither reaches anyone under 18, friends.md).
 */
export function mutualPerks(teen: boolean): MessageKey[] {
  const perks: MessageKey[] = ["dlf.mutual.send", "dlf.mutual.challenge"];
  if (!teen) perks.push("dlf.mutual.checkin", "dlf.mutual.crew");
  return perks;
}

/** Whether a follow just made two people mutual friends: they followed the reader and the reader now follows them. */
export function becameMutual(before: { relation: string; followsYou: boolean }, after: { relation: string; followsYou: boolean }): boolean {
  return before.relation !== "following" && after.relation === "following" && after.followsYou;
}

/** A check-in reply's Activity line key, or null for one this app doesn't know (a newer server). */
export function replyLine(text: string | undefined): MessageKey | null {
  const r = CHECKIN_REPLIES.find((x) => x === text);
  return r ? (`dlf.act.${r}` as const) : null;
}

/** A reply chip's words. */
export const replyLabel = (r: CheckinReply): MessageKey => `dlf.reply.${r}`;

/** The invite pips: how many of `needed` are filled, and whether the friend is one workout away. */
export function invitePips(workouts: number, needed: number): { filled: boolean[]; close: boolean } {
  const n = Math.max(0, Math.floor(needed));
  const done = Math.min(n, Math.max(0, Math.floor(workouts)));
  return { filled: Array.from({ length: n }, (_, i) => i < done), close: n > 0 && n - done === 1 };
}

/**
 * Whether an athlete lifted more today than their last team session on any exercise (a working set with reps).
 * Only a yes or no: the tablet never shows a weight to the room (school-teams.md).
 */
export function upFromLast(st: Pick<TeamSessionState, "sets" | "last">, athlete: string): boolean {
  const last = st.last[athlete] ?? {};
  return st.sets.some((x) => {
    const before = last[x.exercise]?.weight ?? 0;
    return x.athlete === athlete && x.reps > 0 && before > 0 && x.weight > before;
  });
}

/** The newest-bubble tracker: which message (if any) arrived since the chat first loaded. */
export interface NewestState {
  loaded: boolean;
  last: string | null;
  newest: string | null;
}
export const NEWEST_START: NewestState = { loaded: false, last: null, newest: null };

/**
 * Steps the tracker with the list's newest id. The first load and older pages animate nothing; only a new message at the
 * end (sent or arrived by poll) becomes the one bubble that animates in. Returns the same object when nothing changed.
 */
export function stepNewest(s: NewestState, loaded: boolean, last: string | null): NewestState {
  if (!loaded) return s;
  if (!s.loaded) return { loaded: true, last, newest: null };
  if (last === s.last) return s;
  return { loaded: true, last, newest: last };
}
