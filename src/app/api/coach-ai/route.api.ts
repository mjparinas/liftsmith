// Liftsmith Coach, the in-app AI chat (src/server/coachAi.ts, docs/decisions/liftsmith-coach.md). Server build only.
// GET  /api/coach-ai/: whether the coach is on for this account and its credits (the Settings row and the chat's
//      footer). Signed in only. With ?history=1, one page of the account transcript (newest CHAT_PAGE; &before=<ms>
//      for older).
// POST /api/coach-ai/ {message, history?, confirm?, share?, lang?, state?, userId?, assistantId?}: one turn as NDJSON
//      lines (`delta` text, then `done` with reply + proposedActions + credits, or `error`). The phone paints the
//      reply as it arrives and applies an action only after the lifter's confirm setting. Or
//      {action:"state", messageId, actionId, state} to record Apply / No thanks / Undo.
// DELETE /api/coach-ai/: clears the account chat transcript (Settings › Clear chat).
// Refusals carry a code the app explains: off, minor, config, rate, credits (with `credits`), busy, model.
import { cors, preflight, readJson, reply, signedIn } from "@/server/accountHttp";
import {
  clearCoachChat,
  CoachError,
  coachStatus,
  coachTurnNdjson,
  loadCoachChat,
  parseCoachRequest,
  setCoachChatAction,
} from "@/server/coachAi";
import { coachAiPrices } from "@/server/coachAiPass";
import { stripeConfig } from "@/server/stripe";

export const OPTIONS = preflight;
export const maxDuration = 60;

export async function GET(req: Request) {
  const s = await signedIn(req);
  if (s instanceof Response) return s;
  try {
    const st = await coachStatus(s.accountId, null);
    // The web sells the Pass only when Stripe and both Pass prices are set (coachAiPass.ts).
    const base = { ...st, webPass: !!stripeConfig() && !!coachAiPrices() };
    if (new URL(req.url).searchParams.get("history") === "1") {
      const beforeRaw = new URL(req.url).searchParams.get("before");
      const before = beforeRaw ? Number(beforeRaw) : undefined;
      const chat = await loadCoachChat(s.accountId, Number.isFinite(before) ? before : undefined);
      return reply(req, 200, { ...base, messages: chat.messages, more: chat.more });
    }
    return reply(req, 200, base);
  } catch {
    return reply(req, 503, { error: "Couldn't check Liftsmith Coach. Try again in a moment." });
  }
}

export async function POST(req: Request) {
  const s = await signedIn(req);
  if (s instanceof Response) return s;
  const body = await readJson(req, 40_000);
  if (body === undefined) return reply(req, 413, { error: "Too large" });
  // Record an Apply / dismiss / Undo without spending a credit.
  if (body && typeof body === "object" && (body as { action?: unknown }).action === "state") {
    const b = body as Record<string, unknown>;
    const ok = await setCoachChatAction(s.accountId, String(b.messageId ?? ""), String(b.actionId ?? ""), String(b.state ?? ""));
    return reply(req, ok ? 200 : 404, ok ? { ok: true } : { error: "notFound" });
  }
  const r = parseCoachRequest(body);
  if (!r) return reply(req, 400, { error: "Write a message" });
  try {
    return await coachTurnNdjson(s.accountId, r, cors(req.headers.get("origin")));
  } catch (e) {
    if (e instanceof CoachError) return reply(req, e.status, { error: e.code, ...(e.credits ? { credits: e.credits } : {}) });
    console.error("coach ai", e);
    return reply(req, 500, { error: "model" });
  }
}

export async function DELETE(req: Request) {
  const s = await signedIn(req);
  if (s instanceof Response) return s;
  try {
    await clearCoachChat(s.accountId);
    return reply(req, 200, { ok: true });
  } catch {
    return reply(req, 503, { error: "Couldn't clear the chat. Try again in a moment." });
  }
}
