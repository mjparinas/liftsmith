// POST /api/assistant/plan/: the app sends today's plan while an AI assistant is connected (src/server/assistantPlan.ts).
// Kept only when one is. Server build only.
import { preflight, readJson, reply, signedIn } from "@/server/accountHttp";
import { PLAN_MAX_BYTES, savePlan } from "@/server/assistantPlan";
import { rateLimit } from "@/server/db";

export const OPTIONS = preflight;

export async function POST(req: Request) {
  const s = await signedIn(req);
  if (s instanceof Response) return s;
  if (!(await rateLimit(`assistant-plan:${s.accountId}`, 120, 3_600_000).catch(() => true))) return reply(req, 429, { error: "Too many" });
  const body = await readJson(req, PLAN_MAX_BYTES);
  if (body === undefined) return reply(req, 413, { error: "Too large" });
  const r = await savePlan(s.accountId, body);
  return reply(req, r === "bad" ? 400 : 200, { ok: r !== "bad", kept: r === "saved" });
}
