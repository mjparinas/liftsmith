import { registerCustom } from "./exercises";
import { noteChanged, noteDeleted, noteEvents } from "./syncOutbox";
import type { AppEvent, Gym, Profile } from "./types";

// Offline storage: events in IndexedDB (append-only), profile and gyms as last-write-wins records.
// Falls back to memory when IndexedDB is missing (tests, private windows).
//
// Pending buffer (localStorage): Log set also advances `liftsmith.active` synchronously. IndexedDB
// writes are async, so a kill between them used to leave the workout ahead with no set. Staging the
// event bodies here first means `load()` can put them back before the workout screen opens.

const DB = "liftsmith";
const VERSION = 1;
const PENDING_KEY = "liftsmith.pendingEv";

export interface Snapshot {
  events: AppEvent[];
  profile: Profile | null;
  gyms: Gym[];
}

let dbp: Promise<IDBDatabase | null> | null = null;
const memory: Snapshot = { events: [], profile: null, gyms: [] };

function open(): Promise<IDBDatabase | null> {
  if (dbp) return dbp;
  dbp = new Promise((resolve) => {
    if (typeof indexedDB === "undefined") return resolve(null);
    const req = indexedDB.open(DB, VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains("events")) db.createObjectStore("events", { keyPath: "id" });
      if (!db.objectStoreNames.contains("records")) db.createObjectStore("records");
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => resolve(null);
  });
  return dbp;
}

function tx<T>(
  db: IDBDatabase,
  store: string,
  mode: IDBTransactionMode,
  fn: (s: IDBObjectStore) => IDBRequest<T> | void,
): Promise<T | undefined> {
  return new Promise((resolve, reject) => {
    const t = db.transaction(store, mode);
    const r = fn(t.objectStore(store));
    t.oncomplete = () => resolve(r ? r.result : undefined);
    t.onerror = () => reject(t.error);
  });
}

function readPending(): AppEvent[] {
  try {
    const raw = localStorage.getItem(PENDING_KEY);
    if (!raw) return [];
    const list = JSON.parse(raw) as AppEvent[];
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

function writePending(events: AppEvent[]) {
  try {
    if (!events.length) localStorage.removeItem(PENDING_KEY);
    else localStorage.setItem(PENDING_KEY, JSON.stringify(events));
  } catch {
    /* private mode / full */
  }
}

/** Sync durable copy before IndexedDB finishes (and before `persistActive` advances the workout). */
export function stageEvents(events: AppEvent[]) {
  if (!events.length) return;
  const byId = new Map(readPending().map((e) => [e.id, e]));
  for (const e of events) byId.set(e.id, e);
  writePending([...byId.values()]);
}

function dropPending(ids: readonly string[]) {
  if (!ids.length) return;
  const gone = new Set(ids);
  writePending(readPending().filter((e) => !gone.has(e.id)));
}

/** Event ids still only in the pending buffer (not confirmed in IndexedDB). Sync uses this so outbox orphans stay until durable. */
export function pendingEventIds(): string[] {
  return readPending().map((e) => e.id);
}

function mergePending(events: AppEvent[]): AppEvent[] {
  const pending = readPending();
  if (!pending.length) return events;
  const have = new Set(events.map((e) => e.id));
  const extra = pending.filter((e) => !have.has(e.id));
  if (!extra.length) return events;
  return [...events, ...extra].sort((a, b) => a.at - b.at);
}

/**
 * Writes pending events that IndexedDB never got (kill between stageEvents and appendEvents), then clears the buffer.
 * Does not re-queue sync: noteEvents already ran or seedOutbox will, and re-noting would loop tombstones.
 */
async function flushPending(db: IDBDatabase | null, have: ReadonlySet<string>): Promise<AppEvent[]> {
  const pending = readPending();
  if (!pending.length) return [];
  const missing = pending.filter((e) => !have.has(e.id));
  if (missing.length && db) {
    await tx(db, "events", "readwrite", (s) => {
      for (const e of missing) s.put(e);
    });
  } else if (missing.length && !db) {
    const ids = new Set(missing.map((e) => e.id));
    memory.events = [...memory.events.filter((e) => !ids.has(e.id)), ...missing];
  }
  dropPending(pending.map((e) => e.id));
  return missing;
}

export async function load(): Promise<Snapshot> {
  const db = await open();
  if (!db) {
    const base = [...memory.events];
    const extra = await flushPending(null, new Set(base.map((e) => e.id)));
    const events = [...base, ...extra].sort((a, b) => a.at - b.at);
    registerCustom(events);
    return { ...memory, events };
  }
  const [events, profile, gyms] = await Promise.all([
    tx<AppEvent[]>(db, "events", "readonly", (s) => s.getAll() as IDBRequest<AppEvent[]>),
    tx<Profile>(db, "records", "readonly", (s) => s.get("profile") as IDBRequest<Profile>),
    tx<Gym[]>(db, "records", "readonly", (s) => s.get("gyms") as IDBRequest<Gym[]>),
  ]);
  const fromDb = (events ?? []).sort((a, b) => a.at - b.at);
  const extra = await flushPending(db, new Set(fromDb.map((e) => e.id)));
  const sorted = [...fromDb, ...extra].sort((a, b) => a.at - b.at);
  registerCustom(sorted);
  return { events: sorted, profile: profile ?? null, gyms: gyms ?? [] };
}

/** `remote`: the events came from sync, so they aren't queued to be pushed back. */
export async function appendEvents(events: AppEvent[], opts: { remote?: boolean } = {}): Promise<void> {
  if (!opts.remote) {
    noteEvents(events.map((e) => e.id));
    stageEvents(events);
  }
  const db = await open();
  if (!db) {
    const have = new Set(events.map((e) => e.id));
    memory.events = [...memory.events.filter((e) => !have.has(e.id)), ...events];
    dropPending(events.map((e) => e.id));
    return;
  }
  await tx(db, "events", "readwrite", (s) => {
    for (const e of events) s.put(e);
  });
  dropPending(events.map((e) => e.id));
}

export async function deleteEvents(ids: string[], opts: { remote?: boolean } = {}): Promise<void> {
  if (!opts.remote) noteDeleted(ids);
  dropPending(ids);
  const db = await open();
  if (!db) {
    memory.events = memory.events.filter((e) => !ids.includes(e.id));
    return;
  }
  await tx(db, "events", "readwrite", (s) => {
    for (const id of ids) s.delete(id);
  });
}

export async function saveRecord(key: "profile" | "gyms", value: unknown, opts: { remote?: boolean } = {}): Promise<void> {
  if (!opts.remote) noteChanged();
  const db = await open();
  if (!db) {
    (memory as unknown as Record<string, unknown>)[key] = value;
    return;
  }
  await tx(db, "records", "readwrite", (s) => s.put(value, key));
}

export async function eraseAll(): Promise<void> {
  const db = await open();
  memory.events = [];
  memory.profile = null;
  memory.gyms = [];
  writePending([]);
  if (!db) return;
  await tx(db, "events", "readwrite", (s) => s.clear());
  await tx(db, "records", "readwrite", (s) => s.clear());
}
