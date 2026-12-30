"use client";

// Sync with the lifter's account (AGENTS.md "Sync"). Push what this device wrote since the last sync (the
// outbox in syncOutbox.ts), pull what the account's other devices wrote, by cursor, from POST /api/sync/.
// Runs on open, when the app comes back to the foreground or online, and a few seconds after a change.
// Events merge by id, so order and repeats don't matter; the profile and gyms are last write wins.
import { installId } from "./analytics";
import { api, AuthError, forgetAccount, readAccount, setAccountPro, useAccount, type AccountAccess } from "./auth";
import { pendingEventIds } from "./localdb";
import { track } from "./net";
import { useApp } from "./store";
import { noteChanged, onOutbox, readSync, seedOutbox, unsynced, writeSync, type SyncState } from "./syncOutbox";
import type { AppEvent, Gym, Profile } from "./types";
import { readOwner, restartApp, writeEnded, writeOwner } from "./wipe";

const BATCH = 500;
const MAX_BYTES = 3_000_000;
const DEBOUNCE_MS = 4000;

interface Rec {
  key: string;
  value: unknown | null;
  updatedAt: number;
}

interface Reply extends AccountAccess {
  cursor: number;
  events: AppEvent[];
  deleted: string[];
  records: Rec[];
  more: boolean;
  /** An AI assistant is connected to the account: send it today's plan (assistant.ts). */
  assistant?: boolean;
}

export interface Pulled {
  events: AppEvent[];
  deleted: string[];
  profile: Profile | null;
  gyms: Gym[] | null;
}

/** The records this device sends: its profile, each gym, and a removal for each gym it no longer has. */
export function localRecords(profile: Profile, gyms: Gym[], known: string[], now: number): Rec[] {
  // A profile that hasn't been through setup isn't sent: signing in on the welcome screen of a new install must never
  // replace the account's real profile, or put a half-made one on an account that has none yet.
  const recs: Rec[] = [
    ...(profile.onboarded ? [{ key: "profile", value: profile, updatedAt: profile.updatedAt }] : []),
    ...gyms.map((g) => ({ key: `gym:${g.id}`, value: g, updatedAt: g.updatedAt })),
  ];
  for (const id of known) if (!gyms.some((g) => g.id === id)) recs.push({ key: `gym:${id}`, value: null, updatedAt: now });
  return recs;
}

/** Applies the account's records to this device's profile and gyms (newer wins; on a first sync the account's profile wins). */
export function mergeRecords(
  profile: Profile,
  gyms: Gym[],
  recs: Rec[],
  first: boolean,
  now = Date.now(),
  localDeletedGyms?: ReadonlySet<string>,
): { profile: Profile | null; gyms: Gym[] | null; known: string[]; fixed: boolean } {
  let nextProfile: Profile | null = null;
  const p = recs.find((r) => r.key === "profile");
  // An account profile that never finished setup (pushed by an older version) never replaces a set-up one here.
  const usable = !!p?.value && ((p.value as Profile).onboarded || !profile.onboarded);
  // A device that hasn't finished setup takes the account's set-up profile whatever the times say: a browser that signed in
  // under an older version and then answered setup questions has a newer, half-made profile and was stuck in setup for good.
  const rescue = !!p?.value && (p.value as Profile).onboarded && !profile.onboarded;
  if (p && usable && (rescue || p.updatedAt > profile.updatedAt || (first && p.updatedAt !== profile.updatedAt)))
    nextProfile = p.value as Profile;
  let list = [...gyms];
  let changed = false;
  const known: string[] = [];
  for (const r of recs) {
    if (!r.key.startsWith("gym:")) continue;
    const id = r.key.slice(4);
    const i = list.findIndex((g) => g.id === id);
    if (r.value === null) {
      if (i >= 0 && r.updatedAt > list[i].updatedAt) {
        list = list.filter((g) => g.id !== id);
        changed = true;
      }
      continue;
    }
    known.push(id);
    if (i < 0 && localDeletedGyms?.has(id)) continue;
    const g = r.value as Gym;
    if (i < 0) {
      list.push(g);
      changed = true;
    } else if (list[i].updatedAt < r.updatedAt) {
      list[i] = g;
      changed = true;
    }
  }
  // The active gym must still exist.
  const prof = nextProfile ?? profile;
  const fixed = list.length > 0 && !list.some((g) => g.id === prof.activeGymId);
  if (fixed) nextProfile = { ...prof, activeGymId: list[0].id, updatedAt: Math.max(prof.updatedAt + 1, now) };
  return { profile: nextProfile, gyms: changed ? list : null, known, fixed };
}

/**
 * Picks the outbox events to send, up to the batch and byte limits.
 * Missing bodies are left in the outbox (not marked sent): a kill after queuing but before IndexedDB
 * used to clear those ids forever once sync succeeded with an empty body.
 */
export function pickBatch(out: string[], events: AppEvent[]): { send: AppEvent[]; ids: string[] } {
  const byId = new Map(events.map((e) => [e.id, e]));
  const send: AppEvent[] = [];
  const ids: string[] = [];
  let bytes = 0;
  for (const id of out) {
    if (send.length >= BATCH) break;
    const e = byId.get(id);
    if (!e) continue; // deleted since (tombstone is on `del`) or not durable yet — keep the outbox id
    bytes += JSON.stringify(e).length;
    if (bytes > MAX_BYTES && send.length) break;
    ids.push(id);
    send.push(e);
  }
  return { send, ids };
}

let running: Promise<void> | null = null;

export const useSync = { lastSync: () => readSync().lastSync, pending: () => readSync().out.length + readSync().del.length };

/** Syncs now (or joins a sync already running). Quietly does nothing when signed out or offline. */
export function syncNow(): Promise<void> {
  if (!readAccount()) return Promise.resolve();
  // Counted for the syncing ring (net.ts) while it runs.
  running ??= track(run()).finally(() => {
    running = null;
  });
  return running;
}

async function run(): Promise<void> {
  const account = readAccount();
  if (!account) return;
  const store = useApp.getState();
  if (!store.ready) return;
  useAccount.setState({ busy: true });
  // Marks whose data this is, for devices signed in before the mark existed (wipe.ts OWNER_KEY).
  if (!readOwner()) writeOwner(account.id);
  try {
    // The outbox only fills while signed in, so queue what this device logged before (once per sign-in).
    const start = readSync();
    if (!start.seeded)
      writeSync(
        seedOutbox(
          start,
          useApp.getState().events.map((e) => e.id),
        ),
      );
    let assistant = false;
    for (let round = 0; round < 100; round++) {
      const s: SyncState = readSync();
      const { profile, gyms, events } = useApp.getState();
      const { send, ids } = pickBatch(s.out, events);
      const del = s.del.slice(0, BATCH);
      const now = Date.now();
      const records = s.rev !== s.sentRev || s.first ? localRecords(profile, gyms, s.gyms, now) : [];
      const reply = await api<Reply>("/api/sync/", {
        token: account.token,
        body: {
          cursor: s.cursor,
          events: send,
          deleted: del,
          records,
          first: s.first,
          // So this install's store subscription (if any) counts for the account on the web too (the server's access.ts).
          installId: installId(),
        },
      });
      setAccountPro(!!reply.pro, reply);
      assistant = reply.assistant === true;
      const liveGyms = useApp.getState().gyms;
      const liveIds = new Set(liveGyms.map((g) => g.id));
      const localDeletedGyms = new Set(s.gyms.filter((id) => !liveIds.has(id)));
      const merged = mergeRecords(useApp.getState().profile, liveGyms, reply.records, s.first, Date.now(), localDeletedGyms);
      useApp.getState().applySynced({ events: reply.events, deleted: reply.deleted, profile: merged.profile, gyms: merged.gyms });
      // Re-read: the lifter may have logged more while the request was out.
      const after = readSync();
      const sentIds = new Set(ids);
      const sentDel = new Set(del);
      // Remotely deleted ids must leave the outbox: otherwise pickBatch keeps skipping them forever and the sync
      // loop never empties `out` (hundreds of empty POSTs → rate limit). Also drop ids confirmed gone locally
      // (not in the store and not still only in the pending-before-IDB buffer — that race is the #930 design).
      const remoteGone = new Set(reply.deleted);
      const alive = new Set([...useApp.getState().events.map((e) => e.id), ...pendingEventIds()]);
      writeSync({
        ...after,
        cursor: reply.cursor,
        out: after.out.filter((id) => !sentIds.has(id) && !remoteGone.has(id) && alive.has(id)),
        del: after.del.filter((id) => !sentDel.has(id)),
        gyms: merged.known,
        first: false,
        sentRev: s.rev,
        lastSync: Date.now(),
        lastError: undefined,
      });
      // A fix made here (the active gym went away) goes back up on the next round.
      if (merged.fixed) noteChanged();
      const left = readSync();
      // Stop when there's nothing left to push that we can actually send: missing outbox bodies stay in `out`
      // (pending-before-IDB), but spinning empty rounds would burn the hourly sync limit.
      const pushed = send.length > 0 || del.length > 0 || records.length > 0;
      if (!reply.more && !left.del.length && left.rev === left.sentRev && (!left.out.length || !pushed)) break;
    }
    // The server answered, so Friends posts of deleted workouts that couldn't go before can go now (workoutDelete.ts).
    void import("./workoutDelete").then((m) => m.retryUnposts());
    // A connected AI assistant reads today's plan as this device built it (docs/decisions/ai-assistant.md).
    if (assistant) void import("./assistant").then((m) => m.pushAssistantPlan());
  } catch (e) {
    if (e instanceof AuthError && e.signedOut) {
      // The server says the session ended (signed out elsewhere, the account deleted, or a year unused). Like signing out,
      // that wipes the device (Melvin, 2026-11-13), unless changes here never reached the account: then the data stays,
      // and the Account screen offers to sign in again (it's pushed), save a backup or erase it (wipe.ts ENDED_KEY).
      // Any other failure, a 401 without the server's marker included, keeps the sign-in and retries.
      const waiting = unsynced(readSync(), useApp.getState().events.length);
      forgetAccount();
      useAccount.setState({ error: "signedOut" });
      if (waiting > 0) writeEnded(waiting);
      else {
        await useApp.getState().wipeLocal();
        restartApp();
      }
    } else {
      const s = readSync();
      writeSync({ ...s, lastError: e instanceof Error ? e.message : String(e) });
    }
  } finally {
    useAccount.setState({ busy: false });
  }
}

let timer: ReturnType<typeof setTimeout> | undefined;

/** Starts background sync for the app: now, on return to the foreground, when back online, and after changes. */
export function startSync(): () => void {
  void syncNow();
  const soon = () => {
    clearTimeout(timer);
    timer = setTimeout(() => void syncNow(), DEBOUNCE_MS);
  };
  const visible = () => {
    if (document.visibilityState === "visible") void syncNow();
    // Going to the background: push what's waiting now (events, deletes, and record changes), while the app may still run.
    else {
      const s = readSync();
      if (s.out.length || s.del.length || s.rev !== s.sentRev) void syncNow();
    }
  };
  const off = onOutbox(soon);
  document.addEventListener("visibilitychange", visible);
  window.addEventListener("online", soon);
  return () => {
    off();
    clearTimeout(timer);
    document.removeEventListener("visibilitychange", visible);
    window.removeEventListener("online", soon);
  };
}
