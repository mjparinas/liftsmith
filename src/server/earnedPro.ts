// Pro that lifters earn by bringing people (growth plan items 2 and 3, Melvin 2026-11-12; docs/decisions/growth.md).
//
// Give a month, get a month: a friend who accepts a lifter's invite (social.ts `acceptInvite`) within 30 days of
// making their account, then finishes three workouts, earns a month of Pro for each of them. One accept counts per
// friend ever, a lifter earns at most 12 months in any 365 days, and months stack end to end. The workouts are
// counted from the friend's synced events, so it's settled when the friend syncs (`settleReferral`).
//
// Coaches: an account with 3 or more clients who each finished a workout in the last 14 days has Pro for as long as
// that holds (`coachEarnsPro`). Nothing is stored for it; it's worked out on every access check.
//
// Campus clubs: the lifter who started a club has Pro while that club has 5 or more members (the leader included)
// who each finished a workout in the same 14-day window (`clubEarnsPro`). The admin flag `campusClubs` turns it off.
import { FLAGS } from "@/lib/flags";
import type { InviteFriend, InviteStatus } from "@/lib/referral";

import { query, run } from "./db";
import { flagStates } from "./flags";
import { notifyPlain } from "./push";
import { isMinor } from "./teams";

const DAY = 86_400_000;
export const EARNED = {
  /** Workouts the invited friend finishes before both get their month. */
  workouts: 3,
  /** Logged sets a finished workout needs to count. */
  setsPerWorkout: 3,
  /** Days of Pro each. */
  days: 30,
  /** Only a new account's acceptance counts: made at most this long before accepting. */
  newAccountDays: 30,
  /** Months a lifter can earn from invites in any 365 days. */
  perYear: 12,
  /** Clients training, each with a workout in the last `activeDays`, for a coach's free Pro. */
  coachClients: 3,
  /**
   * Members of one club the lifter started, the leader included, who each finished a workout in the last
   * `activeDays`, for that leader's free Pro (growth item 10).
   */
  clubMembers: 5,
  activeDays: 14,
} as const;

/** Records that `friendId` joined through `inviterId`'s invite, if it's the friend's first and their account is new. */
export async function recordAccept(friendId: string, inviterId: string, now = Date.now()): Promise<void> {
  if (friendId === inviterId) return;
  const [acct] = await query<{ created_at: number }>("SELECT created_at FROM accounts WHERE id = ?", [friendId]);
  if (!acct || now - Number(acct.created_at) > EARNED.newAccountDays * DAY) return;
  await run("INSERT OR IGNORE INTO invite_accepts (friend_id, inviter_id, at) VALUES (?, ?, ?)", [friendId, inviterId, now]);
}

/**
 * Finished workouts in the account's synced events since `from` that hold real logged sets: at least
 * `EARNED.setsPerWorkout` sets with reps (or seconds, for holds and cardio) under the same session (Melvin, 2026-11-13,
 * after the security audit). A bare "workout finished" with nothing logged doesn't earn anyone Pro.
 */
async function workoutsSince(accountId: string, from: number): Promise<number> {
  const [r] = await query<{ n: number }>(
    `SELECT COUNT(*) AS n FROM (
       SELECT json_extract(body, '$.sessionId') AS sid
       FROM sync_events
       WHERE account_id = ?1 AND at >= ?2 - 86400000 AND body IS NOT NULL
         AND json_extract(body, '$.type') IN ('sessionEnd', 'set')
         AND json_extract(body, '$.sessionId') IS NOT NULL
       GROUP BY sid
       HAVING MAX(CASE WHEN json_extract(body, '$.type') = 'sessionEnd' AND at >= ?2 THEN 1 ELSE 0 END) = 1
          AND SUM(CASE WHEN json_extract(body, '$.type') = 'set' AND json_extract(body, '$.reps') > 0 THEN 1 ELSE 0 END) >= ?3
     )`,
    [accountId, from, EARNED.setsPerWorkout],
  );
  return Number(r?.n ?? 0);
}

/** How many of the given accounts finished at least one qualifying workout since `from`, in batched IN queries. */
async function activeCountSince(accountIds: readonly string[], from: number): Promise<number> {
  const unique = [...new Set(accountIds.filter(Boolean))];
  if (!unique.length) return 0;
  let active = 0;
  for (let i = 0; i < unique.length; i += 400) {
    const chunk = unique.slice(i, i + 400);
    const placeholders = chunk.map((_, idx) => `?${idx + 3}`).join(", ");
    const [r] = await query<{ n: number }>(
      `SELECT COUNT(DISTINCT account_id) AS n FROM (
         SELECT account_id, json_extract(body, '$.sessionId') AS sid
         FROM sync_events
         WHERE account_id IN (${placeholders}) AND at >= ?1 - 86400000 AND body IS NOT NULL
           AND json_extract(body, '$.type') IN ('sessionEnd', 'set')
           AND json_extract(body, '$.sessionId') IS NOT NULL
         GROUP BY account_id, sid
         HAVING MAX(CASE WHEN json_extract(body, '$.type') = 'sessionEnd' AND at >= ?1 THEN 1 ELSE 0 END) = 1
            AND SUM(CASE WHEN json_extract(body, '$.type') = 'set' AND json_extract(body, '$.reps') > 0 THEN 1 ELSE 0 END) >= ?2
       )`,
      [from, EARNED.setsPerWorkout, ...chunk],
    );
    active += Number(r?.n ?? 0);
  }
  return active;
}

/** Whether invites pay out right now (the admin flag `referralReward`; on when the flags can't be read). */
export async function referralOn(): Promise<boolean> {
  try {
    const v = (await flagStates()).get("referralReward")?.value;
    return typeof v === "boolean" ? v : FLAGS.referralReward.default;
  } catch {
    return FLAGS.referralReward.default;
  }
}

/** Whether a club leader can earn Pro (the admin flag `campusClubs`; on when the flags can't be read). */
async function campusClubsOn(): Promise<boolean> {
  try {
    const v = (await flagStates()).get("campusClubs")?.value;
    return typeof v === "boolean" ? v : FLAGS.campusClubs.default;
  } catch {
    return FLAGS.campusClubs.default;
  }
}

const nameOf = async (accountId: string) => {
  const [p] = await query<{ name: string }>("SELECT name FROM social_profiles WHERE account_id = ?", [accountId]);
  return p?.name ? String(p.name) : "";
};

/**
 * Gives the friend and their inviter a month each once the friend has finished three workouts since accepting.
 * Called after the friend syncs; does nothing when there's nothing to settle, or while the `referralReward` flag is
 * off (the invite waits and pays once it's back on). Returns whether it rewarded. Both hear about it by push, except
 * someone under 18 (no promotional rewards pushed at teens, docs/decisions/school-teams.md).
 */
export async function settleReferral(friendId: string, now = Date.now()): Promise<boolean> {
  if (!(await referralOn())) return false;
  const [a] = await query<{ inviter_id: string; at: number }>(
    "SELECT inviter_id, at FROM invite_accepts WHERE friend_id = ? AND rewarded_at IS NULL",
    [friendId],
  );
  if (!a) return false;
  if ((await workoutsSince(friendId, Number(a.at))) < EARNED.workouts) return false;
  // Claim it in one statement, so two syncs racing can't reward twice.
  const claimed = await query("UPDATE invite_accepts SET rewarded_at = ? WHERE friend_id = ? AND rewarded_at IS NULL RETURNING friend_id", [
    now,
    friendId,
  ]);
  if (!claimed.length) return false;
  const inviter = String(a.inviter_id);
  await run("INSERT OR IGNORE INTO earned_pro (account_id, friend_id, at, days) VALUES (?, ?, ?, ?)", [
    friendId,
    friendId,
    now,
    EARNED.days,
  ]);
  const [recent] = await query<{ n: number }>(
    "SELECT COUNT(*) AS n FROM earned_pro WHERE account_id = ? AND friend_id != account_id AND at > ?",
    [inviter, now - 365 * DAY],
  );
  const inviterEarns = Number(recent?.n ?? 0) < EARNED.perYear;
  if (inviterEarns) {
    await run("INSERT OR IGNORE INTO earned_pro (account_id, friend_id, at, days) VALUES (?, ?, ?, ?)", [
      inviter,
      friendId,
      now,
      EARNED.days,
    ]);
  }
  const [friendName, inviterName] = await Promise.all([nameOf(friendId), nameOf(inviter)]);
  await Promise.all([
    (async () => {
      if (!(await isMinor(friendId, now))) await notifyPlain(friendId, "referralFriend", { name: inviterName }, "#/pro");
    })(),
    (async () => {
      if (inviterEarns && !(await isMinor(inviter, now))) await notifyPlain(inviter, "referralInviter", { name: friendName }, "#/friends");
    })(),
  ]);
  return true;
}

/**
 * The lifter's invites, for "Your invites" on Friends › People: each friend who joined with their link, how many of the
 * three workouts they've done, whether it paid out, the months earned in the last 365 days and when earned Pro ends.
 * `joined` is the invite this lifter joined with, if any, so a new lifter sees how close they are to their own month.
 * `reward` is false while the flag is off and for anyone under 18, and the app then leaves the reward unsaid.
 */
export async function inviteStatus(accountId: string, now = Date.now()): Promise<InviteStatus> {
  const rows = await query<{ friend_id: string; at: number; rewarded_at: number | null; name: string | null; handle: string | null }>(
    `SELECT ia.friend_id, ia.at, ia.rewarded_at, sp.name, sp.handle FROM invite_accepts ia
     LEFT JOIN social_profiles sp ON sp.account_id = ia.friend_id AND sp.suspended = 0
     WHERE ia.inviter_id = ? ORDER BY ia.at DESC LIMIT 50`,
    [accountId],
  );
  const friend = async (r: { friend_id: string; at: number; rewarded_at: number | null; name: string | null; handle: string | null }) => {
    const rewarded = r.rewarded_at != null;
    const done = rewarded ? EARNED.workouts : Math.min(EARNED.workouts, await workoutsSince(String(r.friend_id), Number(r.at)));
    return { name: String(r.name ?? ""), handle: String(r.handle ?? ""), workouts: done, rewarded } satisfies InviteFriend;
  };
  const friends = await Promise.all(rows.map(friend));
  const [mine] = await query<{ inviter_id: string; at: number; rewarded_at: number | null; name: string | null; handle: string | null }>(
    `SELECT ia.inviter_id, ia.at, ia.rewarded_at, sp.name, sp.handle FROM invite_accepts ia
     LEFT JOIN social_profiles sp ON sp.account_id = ia.inviter_id AND sp.suspended = 0
     WHERE ia.friend_id = ?`,
    [accountId],
  );
  const joined = mine ? await friend({ ...mine, friend_id: accountId }) : null;
  const [recent] = await query<{ n: number }>(
    "SELECT COUNT(*) AS n FROM earned_pro WHERE account_id = ? AND friend_id != account_id AND at > ?",
    [accountId, now - 365 * DAY],
  );
  const until = await earnedUntil(accountId);
  const [on, minor] = await Promise.all([referralOn(), isMinor(accountId, now)]);
  return {
    friends,
    joined,
    months: Number(recent?.n ?? 0),
    perYear: EARNED.perYear,
    needed: EARNED.workouts,
    until: until != null && until > now ? until : null,
    reward: on && !minor,
  };
}

/** When the account's earned Pro ends: months laid end to end from when each was earned. Null with none. */
export async function earnedUntil(accountId: string): Promise<number | null> {
  const rows = await query<{ at: number; days: number }>("SELECT at, days FROM earned_pro WHERE account_id = ? ORDER BY at", [accountId]);
  let until: number | null = null;
  for (const r of rows) until = Math.max(until ?? 0, Number(r.at)) + Number(r.days) * DAY;
  return until;
}

/**
 * Whether a club leader has one club with enough members training right now for free Pro. The leader is a member, so
 * their own workout counts toward `EARNED.clubMembers`. One club has to reach the bar; two clubs don't add together.
 * A club they only joined doesn't count. Off while `campusClubs` is off.
 */
export async function clubEarnsPro(accountId: string, now = Date.now()): Promise<boolean> {
  if (!(await campusClubsOn())) return false;
  const owned = await query<{ id: string }>("SELECT id FROM clubs WHERE owner_id = ?", [accountId]);
  if (!owned.length) return false;
  const since = now - EARNED.activeDays * DAY;
  const clubIds = owned.map((c) => String(c.id));
  const members = await query<{ club_id: string; account_id: string }>(
    `SELECT club_id, account_id FROM club_members WHERE club_id IN (${clubIds.map(() => "?").join(", ")})`,
    clubIds,
  );
  const byClub = new Map<string, string[]>();
  for (const m of members) {
    const cid = String(m.club_id);
    let list = byClub.get(cid);
    if (!list) byClub.set(cid, (list = []));
    list.push(String(m.account_id));
  }
  for (const ids of byClub.values()) {
    if (ids.length < EARNED.clubMembers) continue;
    if ((await activeCountSince(ids, since)) >= EARNED.clubMembers) return true;
  }
  return false;
}

/** Whether a coach has enough clients training right now for free Pro. */
export async function coachEarnsPro(accountId: string, now = Date.now()): Promise<boolean> {
  const clients = await query<{ client_id: string }>("SELECT client_id FROM coach_links WHERE coach_id = ?", [accountId]);
  if (clients.length < EARNED.coachClients) return false;
  return (
    (await activeCountSince(
      clients.map((c) => String(c.client_id)),
      now - EARNED.activeDays * DAY,
    )) >= EARNED.coachClients
  );
}

/** Deleting an account forgets its earned months and any invite still waiting to pay out. */
export const earnedDeletes = (accountId: string) => [
  { sql: "DELETE FROM earned_pro WHERE account_id = ?", args: [accountId] },
  { sql: "DELETE FROM invite_accepts WHERE (friend_id = ? OR inviter_id = ?) AND rewarded_at IS NULL", args: [accountId, accountId] },
];
