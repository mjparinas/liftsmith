// Admin › AI spend (src/server/aiSpendReport.ts): Liftsmith coach credits and Anthropic $ / tokens, plus the admin
// helpers' day and per-model spend. Staff may read. Admins may grant or remove unlimited coach credits.
//   POST {action: "coachUnlimited", email | id, on}
import { audit, json, requireStaff } from "@/server/adminAuth";
import { readBody } from "@/server/adminBody";
import { aiSpendReport } from "@/server/aiSpendReport";
import { listCoachUnlimited, provisionCoachUnlimited } from "@/server/coachAiGrants";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const gate = await requireStaff(req);
  if ("response" in gate) return gate.response;
  const [report, unlimited] = await Promise.all([aiSpendReport(), listCoachUnlimited()]);
  return json(200, { ...report, unlimited });
}

export async function POST(req: Request) {
  const gate = await requireStaff(req, { write: true });
  if ("response" in gate) return gate.response;
  const body = await readBody(req);
  if (!body) return json(400, { error: "Not JSON" });
  if (body.action !== "coachUnlimited") return json(400, { error: "Unknown action" });
  const r = await provisionCoachUnlimited({ id: body.id, email: body.email, on: body.on }, gate.staff.email);
  if (!r.ok) return json(r.status, { error: r.error });
  await audit(gate.staff.email, body.on ? "account.coachUnlimited" : "account.coachLimited", r.accountId);
  return json(200, { ok: true, accountId: r.accountId, unlimited: await listCoachUnlimited() });
}
