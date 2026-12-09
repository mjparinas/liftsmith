// Admin › AI spend (src/server/aiSpendReport.ts): Liftsmith coach credits and Anthropic $ / tokens, plus the admin
// helpers' day and per-model spend. Staff may read; nothing here writes.
import { json, requireStaff } from "@/server/adminAuth";
import { aiSpendReport } from "@/server/aiSpendReport";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const gate = await requireStaff(req);
  if ("response" in gate) return gate.response;
  return json(200, await aiSpendReport());
}
