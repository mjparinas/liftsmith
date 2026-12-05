// Coach voice messages (src/server/voiceMessages.ts, docs/decisions/trainer-mode.md "Voice messages in coach chat").
// Signed in only. Server build only. Audio bytes never pass through here: the phone uploads straight to Vercel Blob
// with the token "start" hands back, and plays from the link GET ?open= hands back.
// GET: `{ send: "ok" | "off" }` — whether private Blob is set up (mic hidden when off).
// GET ?open=<id>: a one-hour signed url and the clip length.
// POST { action }: "start" (`id` of the other person, `bytes`, `secs`, `type`), "finish" (`id` of the message),
// "cancel" (`id` of an unfinished upload).
// POST { type: "blob.generate-presigned-url", payload: { pathname } }: OIDC store presign for the sender's unfinished row.
import { preflight, readJson, reply, signedIn } from "@/server/accountHttp";
import {
  cancelVoice,
  finishVoice,
  openVoice,
  presignVoice,
  startVoice,
  voiceSendState,
} from "@/server/voiceMessages";

export const OPTIONS = preflight;

export async function GET(req: Request) {
  const s = await signedIn(req);
  if (s instanceof Response) return s;
  const id = new URL(req.url).searchParams.get("open");
  if (id === null) return reply(req, 200, { send: await voiceSendState() });
  const r = await openVoice(s.accountId, id);
  return r ? reply(req, 200, r) : reply(req, 404, { error: "gone" });
}

const STATUS: Record<string, number> = {
  notLinked: 403,
  off: 503,
  bad: 400,
  big: 413,
  long: 400,
  slow: 429,
  unknown: 404,
  missing: 409,
};

export async function POST(req: Request) {
  const s = await signedIn(req);
  if (s instanceof Response) return s;
  const body = (await readJson(req)) as { action?: unknown; id?: unknown; type?: unknown; payload?: { pathname?: unknown } } | undefined;
  if (!body || typeof body !== "object") return reply(req, 400, { error: "Bad request." });
  if (body.type === "blob.generate-presigned-url") {
    const presignedUrlPayload = await presignVoice(s.accountId, body.payload?.pathname);
    return presignedUrlPayload ? reply(req, 200, { type: body.type, presignedUrlPayload }) : reply(req, 404, { error: "gone" });
  }
  const answer = (r: object) => ("error" in r ? reply(req, STATUS[String(r.error)] ?? 400, r) : reply(req, 200, r));
  switch (body.action) {
    case "start":
      return answer(await startVoice(s.accountId, body));
    case "finish": {
      const r = await finishVoice(s.accountId, body.id);
      return "error" in r ? answer(r) : reply(req, 200, { message: r });
    }
    case "cancel":
      return (await cancelVoice(s.accountId, body.id)) ? reply(req, 200, { ok: true }) : reply(req, 404, { error: "gone" });
    default:
      return reply(req, 400, { error: "Bad request." });
  }
}
