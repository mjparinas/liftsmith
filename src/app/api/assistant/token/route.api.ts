// POST /api/assistant/token/: an AI assistant swaps its one-use code, or its refresh token, for new tokens
// (src/server/assistantAuth.ts). Form-encoded as OAuth asks; JSON is read too. Server build only.
import { hasDb } from "@/server/accountHttp";
import { limited } from "@/server/accounts";
import { oauthFields, siteOrigin, token } from "@/server/assistantAuth";

const HEADERS = { "Cache-Control": "no-store", Pragma: "no-cache", "Access-Control-Allow-Origin": "*" };

export function OPTIONS() {
  return new Response(null, {
    status: 204,
    headers: { ...HEADERS, "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type" },
  });
}

export async function POST(req: Request) {
  if (!hasDb()) return Response.json({ error: "temporarily_unavailable" }, { status: 503, headers: HEADERS });
  // The assistant's own servers call this for every lifter, so the per-network cap is wide; tokens are 256-bit random.
  if (await limited(req, "assistant-token", 600)) return Response.json({ error: "slow_down" }, { status: 429, headers: HEADERS });
  const p = await oauthFields(req);
  if (!p) return Response.json({ error: "invalid_request" }, { status: 400, headers: HEADERS });
  const r = await token(p, siteOrigin(req));
  return Response.json(r.body, { status: r.status, headers: HEADERS });
}
