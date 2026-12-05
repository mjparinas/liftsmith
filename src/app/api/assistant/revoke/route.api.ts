// POST /api/assistant/revoke/ (RFC 7009): an AI assistant gives up a token. Always 200, as the RFC asks.
import { hasDb } from "@/server/accountHttp";
import { limited } from "@/server/accounts";
import { oauthFields, revoke } from "@/server/assistantAuth";

const HEADERS = { "Cache-Control": "no-store", "Access-Control-Allow-Origin": "*" };

export function OPTIONS() {
  return new Response(null, {
    status: 204,
    headers: { ...HEADERS, "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type" },
  });
}

export async function POST(req: Request) {
  if (!hasDb()) return new Response(null, { status: 503, headers: HEADERS });
  if (await limited(req, "assistant-token", 600)) return Response.json({ error: "slow_down" }, { status: 429, headers: HEADERS });
  const p = await oauthFields(req);
  if (p) await revoke(p);
  return new Response(null, { status: 200, headers: HEADERS });
}
