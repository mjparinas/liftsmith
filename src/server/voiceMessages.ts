// Voice messages in coach 1:1 chat (Melvin, 2026-12-04 explore; docs/decisions/trainer-mode.md "Voice messages in
// coach chat"). Hold-to-record clips go straight to the same private Vercel Blob store as form videos; Turso keeps
// the message row. Club and team chat stay text-only for now (no audio moderation).
import { randomBytes } from "node:crypto";

import { muted } from "@/lib/coachStatus";

import { isAccountId, isClient, nameOf } from "./coach";
import { presenceOf, stopTyping } from "./coachPresence";
import { batch, query, rateLimit, run } from "./db";
import { blobConfigured, privateBlobStore, type PresignedUpload } from "./formVideos";
import { notifyCoach } from "./push";

export const VOICE_LIMITS = {
  /** Longest clip, in seconds. */
  secs: 60,
  /** Biggest file: a minute of phone audio is well under this. */
  bytes: 2 * 1024 * 1024,
  /** Voice sends per account per hour (on top of the usual chat rate). */
  perHour: 40,
  uploadMs: 30 * 60_000,
  watchMs: 60 * 60_000,
};

/** Audio types the phone's MediaRecorder can make; extension for the Blob path. */
export const VOICE_TYPES: Record<string, string> = {
  "audio/webm": "webm",
  "audio/mp4": "m4a",
  "audio/mpeg": "mp3",
  "audio/ogg": "ogg",
};

/** Push / dock preview when the message is a voice clip (English in the push payload, like GIF titles). */
export const VOICE_PUSH = "Voice message";

export type VoiceSendState = "ok" | "off";

export const voiceConfigured = blobConfigured;

export async function voiceSendState(): Promise<VoiceSendState> {
  return privateBlobStore() ? "ok" : "off";
}

type VoiceRow = {
  id: string;
  coach_id: string;
  client_id: string;
  from_id: string;
  at: number;
  voice_path: string | null;
  voice_secs: number;
  voice_bytes: number;
  voice_ready: number;
};

const newId = () => randomBytes(9).toString("base64url");
const uploadCap = (bytes: number) => Math.min(VOICE_LIMITS.bytes, Math.ceil(bytes * 1.05) + 8_192);

async function pairOf(a: string, b: string): Promise<{ coach: string; client: string } | null> {
  if (await isClient(a, b)) return { coach: a, client: b };
  if (await isClient(b, a)) return { coach: b, client: a };
  return null;
}

const READ_SQL = `INSERT INTO coach_reads (account_id, other_id, read_at) VALUES (?, ?, ?)
  ON CONFLICT (account_id, other_id) DO UPDATE SET read_at = MAX(coach_reads.read_at, excluded.read_at)`;

export type StartVoiceError = "notLinked" | "off" | "bad" | "big" | "long" | "slow";

/**
 * Either side starts a voice message: checks the clip, inserts a hidden row (`voice_ready = 0`), and hands back a
 * one-upload token (or null when the store is OIDC-only and the phone must ask `presignVoice`).
 */
export async function startVoice(
  fromId: string,
  x: unknown,
  now = Date.now(),
  id = newId(),
): Promise<{ id: string; path: string; token: string | null } | { error: StartVoiceError }> {
  const b = (x ?? {}) as { id?: unknown; bytes?: unknown; secs?: unknown; type?: unknown };
  const s = privateBlobStore();
  if (!s) return { error: "off" };
  if (!isAccountId(b.id)) return { error: "notLinked" };
  const pair = await pairOf(fromId, b.id);
  if (!pair) return { error: "notLinked" };
  const type = typeof b.type === "string" ? b.type.split(";")[0]!.trim().toLowerCase() : "";
  const ext = VOICE_TYPES[type];
  const bytes = typeof b.bytes === "number" && Number.isFinite(b.bytes) ? Math.round(b.bytes) : 0;
  const secs = typeof b.secs === "number" && Number.isFinite(b.secs) ? Math.round(b.secs * 10) / 10 : 0;
  if (!ext || bytes <= 0 || secs <= 0) return { error: "bad" };
  if (bytes > VOICE_LIMITS.bytes) return { error: "big" };
  if (secs > VOICE_LIMITS.secs + 1) return { error: "long" };
  if (!(await rateLimit(`coachvoice:${fromId}`, VOICE_LIMITS.perHour, 3_600_000, now))) return { error: "slow" };
  await dropStale(fromId, now);
  const path = `voice-messages/${id}.${ext}`;
  await batch([
    {
      sql: `INSERT INTO coach_messages (id, coach_id, client_id, from_id, body, at, sticker, gif, voice_path, voice_secs, voice_bytes, voice_ready)
            VALUES (?, ?, ?, ?, '', ?, NULL, NULL, ?, ?, ?, 0)`,
      args: [id, pair.coach, pair.client, fromId, now, path, secs, bytes],
    },
    { sql: READ_SQL, args: [fromId, b.id, now] },
  ]);
  await stopTyping(fromId);
  const token = await s.uploadToken(path, uploadCap(bytes), Object.keys(VOICE_TYPES), now + VOICE_LIMITS.uploadMs);
  return { id, path, token };
}

/** OIDC stores: only the sender of an unfinished voice row may get a presigned PUT for its path. */
export async function presignVoice(fromId: string, pathname: unknown, now = Date.now()): Promise<PresignedUpload | null> {
  const s = privateBlobStore();
  if (!s || typeof pathname !== "string") return null;
  const [row] = await query<VoiceRow>(
    "SELECT * FROM coach_messages WHERE from_id = ? AND voice_ready = 0 AND voice_path = ?",
    [fromId, pathname],
  );
  const until = row ? Number(row.at) + VOICE_LIMITS.uploadMs : 0;
  if (!row || until <= now) return null;
  return s.presignUpload(String(row.voice_path), uploadCap(Number(row.voice_bytes)), Object.keys(VOICE_TYPES), until);
}

async function dropStale(fromId: string, now: number) {
  const stale = await query<VoiceRow>(
    "SELECT * FROM coach_messages WHERE from_id = ? AND voice_ready = 0 AND voice_path IS NOT NULL AND at < ?",
    [fromId, now - 2 * VOICE_LIMITS.uploadMs],
  );
  await removeVoiceRows(stale);
}

async function removeVoiceRows(rows: VoiceRow[]) {
  if (!rows.length) return;
  const s = privateBlobStore();
  const paths = rows.map((r) => String(r.voice_path)).filter(Boolean);
  if (s && paths.length) await s.remove(paths).catch(() => null);
  await batch(rows.map((r) => ({ sql: "DELETE FROM coach_messages WHERE id = ?", args: [r.id] })));
}

export type FinishVoiceError = "unknown" | "missing" | "big" | "off";

export interface VoiceMessage {
  id: string;
  from: string;
  text: string;
  at: number;
  voice: { secs: number };
}

/** Upload done: check size, show the message, push the other side. */
export async function finishVoice(
  fromId: string,
  id: unknown,
  now = Date.now(),
): Promise<VoiceMessage | { error: FinishVoiceError }> {
  const s = privateBlobStore();
  if (!s) return { error: "off" };
  if (typeof id !== "string") return { error: "unknown" };
  const [r] = await query<VoiceRow>("SELECT * FROM coach_messages WHERE id = ? AND from_id = ? AND voice_path IS NOT NULL", [
    id,
    fromId,
  ]);
  if (!r) return { error: "unknown" };
  if (Number(r.voice_ready) === 1) {
    return { id: String(r.id), from: fromId, text: "", at: Number(r.at), voice: { secs: Number(r.voice_secs) } };
  }
  const size = await s.size(String(r.voice_path));
  if (size === null) return { error: "missing" };
  if (size > VOICE_LIMITS.bytes) {
    await removeVoiceRows([r]);
    return { error: "big" };
  }
  await run("UPDATE coach_messages SET voice_ready = 1, voice_bytes = ?, at = ? WHERE id = ?", [size, now, id]);
  const other = String(r.from_id) === String(r.coach_id) ? String(r.client_id) : String(r.coach_id);
  if (!muted(await presenceOf(other), now)) {
    await notifyCoach(other, "coachMsg", { name: await nameOf(fromId), text: VOICE_PUSH }, `#/trainer/m.${fromId}`);
  }
  return { id: String(r.id), from: fromId, text: "", at: now, voice: { secs: Number(r.voice_secs) } };
}

/** A ready voice message this account is in, or null. */
async function ownReady(accountId: string, id: unknown): Promise<VoiceRow | null> {
  if (typeof id !== "string" || !id) return null;
  const [r] = await query<VoiceRow>(
    `SELECT * FROM coach_messages WHERE id = ? AND voice_ready = 1 AND voice_path IS NOT NULL
     AND (coach_id = ? OR client_id = ?)`,
    [id, accountId, accountId],
  );
  return r ?? null;
}

/** A one-hour signed link to play a voice message both sides of the link may open. */
export async function openVoice(
  accountId: string,
  id: unknown,
  now = Date.now(),
): Promise<{ url: string; secs: number } | null> {
  const s = privateBlobStore();
  const r = await ownReady(accountId, id);
  if (!s || !r || !r.voice_path) return null;
  const url = await s.watchUrl(String(r.voice_path), now + VOICE_LIMITS.watchMs);
  return { url, secs: Number(r.voice_secs) };
}

/** Drop an unfinished upload the sender cancelled. */
export async function cancelVoice(fromId: string, id: unknown): Promise<boolean> {
  if (typeof id !== "string") return false;
  const [r] = await query<VoiceRow>(
    "SELECT * FROM coach_messages WHERE id = ? AND from_id = ? AND voice_ready = 0 AND voice_path IS NOT NULL",
    [id, fromId],
  );
  if (!r) return false;
  await removeVoiceRows([r]);
  return true;
}

/** Unlink / leave: remove every voice file between the pair (message rows go with unlink). */
export async function dropPairVoices(a: string, b: string): Promise<void> {
  const rows = await query<VoiceRow>(
    `SELECT * FROM coach_messages WHERE voice_path IS NOT NULL AND
     ((coach_id = ? AND client_id = ?) OR (coach_id = ? AND client_id = ?))`,
    [a, b, b, a],
  );
  const s = privateBlobStore();
  const paths = rows.map((r) => String(r.voice_path)).filter(Boolean);
  if (s && paths.length) await s.remove(paths).catch(() => null);
}

/** Account delete/reset: remove this account's voice files (rows go with coachCleanup). */
export async function dropVoicesOf(accountId: string): Promise<void> {
  const rows = await query<VoiceRow>(
    "SELECT * FROM coach_messages WHERE voice_path IS NOT NULL AND (coach_id = ? OR client_id = ? OR from_id = ?)",
    [accountId, accountId, accountId],
  );
  const s = privateBlobStore();
  const paths = rows.map((r) => String(r.voice_path)).filter(Boolean);
  if (s && paths.length) await s.remove(paths).catch(() => null);
}
