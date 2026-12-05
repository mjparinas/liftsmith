// Coach voice messages on the phone (Melvin, 2026-12-04; server: src/server/voiceMessages.ts, decision:
// docs/decisions/trainer-mode.md "Voice messages in coach chat"). Hold to record, release to send; bytes go straight
// to private storage. Pure web: getUserMedia + MediaRecorder + <audio>, so Android, iOS and the web get it together.
import { api, apiUrl, AuthError, readAccount } from "./auth";
import type { Message } from "./trainer";

/** The server's VOICE_LIMITS the phone checks first. */
export const VOICE_MAX = { secs: 60, bytes: 2 * 1024 * 1024 };
export type VoiceSendState = "ok" | "off";

function token(): string {
  const a = readAccount();
  if (!a) throw new AuthError("signedOut", 401);
  return a.token;
}
const post = <T>(body: Record<string, unknown>) => api<T>("/api/coach/voice/", { token: token(), body });

export const loadVoiceSend = () => api<{ send: VoiceSendState }>("/api/coach/voice/", { token: token() });
export const openVoiceUrl = (id: string) =>
  api<{ url: string; secs: number }>(`/api/coach/voice/?open=${encodeURIComponent(id)}`, { token: token() });
export const cancelVoiceUpload = async (id: string) => void (await post({ action: "cancel", id }));

/** Type without codecs ("audio/webm;codecs=opus" → audio/webm), or "" when the server won't keep it. */
export function baseAudioType(type: string): "audio/webm" | "audio/mp4" | "audio/mpeg" | "audio/ogg" | "" {
  const t = type.split(";")[0]!.trim().toLowerCase();
  return t === "audio/webm" || t === "audio/mp4" || t === "audio/mpeg" || t === "audio/ogg" ? t : "";
}

/** Best MediaRecorder mime the phone supports for a short voice clip. */
export function voiceRecorderType(supported: (t: string) => boolean): string {
  const types = [
    "audio/webm;codecs=opus",
    "audio/webm",
    "audio/mp4",
    "audio/ogg;codecs=opus",
    "audio/ogg",
  ];
  return types.find((x) => supported(x)) ?? "";
}

export type VoiceProblem = "type" | "long" | "big" | "empty";
export function voiceProblem(c: { type: string; bytes: number; secs: number }): VoiceProblem | null {
  if (!baseAudioType(c.type)) return "type";
  if (c.bytes <= 0 || !(c.secs > 0)) return "empty";
  if (c.bytes > VOICE_MAX.bytes) return "big";
  if (c.secs > VOICE_MAX.secs + 1) return "long";
  return null;
}

/** Length as 0:07 / 1:02. */
export function voiceStamp(secs: number): string {
  const s = Math.max(0, Math.floor(secs));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

/**
 * Uploads a recorded clip to the other person: start → Blob put (or OIDC presign) → finish. Returns the ready message.
 */
export async function sendVoice(
  clip: { file: Blob; type: string; secs: number },
  toId: string,
  onProgress?: (share: number) => void,
  signal?: AbortSignal,
): Promise<Message> {
  const type = baseAudioType(clip.type);
  if (!type) throw new AuthError("bad");
  const start = await post<{ id: string; path: string; token: string | null }>({
    action: "start",
    id: toId,
    bytes: clip.file.size,
    secs: Math.round(clip.secs * 10) / 10,
    type,
  });
  const { put, uploadPresigned } = await import("@vercel/blob/client");
  const progress = (e: { percentage: number }) => onProgress?.(Math.min(1, e.percentage / 100));
  try {
    if (start.token) {
      await put(start.path, clip.file, {
        access: "private",
        token: start.token,
        contentType: type,
        abortSignal: signal,
        onUploadProgress: progress,
      });
    } else {
      await uploadPresigned(start.path, clip.file, {
        access: "private",
        handleUploadUrl: apiUrl("/api/coach/voice/"),
        headers: { Authorization: `Bearer ${token()}` },
        contentType: type,
        abortSignal: signal,
        onUploadProgress: progress,
      });
    }
  } catch (e) {
    await cancelVoiceUpload(start.id).catch(() => null);
    if (signal?.aborted) throw new AuthError("cancelled");
    throw new AuthError(e instanceof Error && /network|fetch|offline/i.test(e.message) ? "offline" : "upload");
  }
  onProgress?.(1);
  return (await post<{ message: Message }>({ action: "finish", id: start.id })).message;
}
