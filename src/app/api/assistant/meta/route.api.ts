// GET /.well-known/oauth-protected-resource[/api/mcp/] and /.well-known/oauth-authorization-server (rewritten here in
// next.config.ts): how an AI assistant finds out how to sign in to the MCP endpoint (src/server/assistantAuth.ts).
import { authorizationServerMetadata, protectedResourceMetadata, siteOrigin } from "@/server/assistantAuth";

export function GET(req: Request) {
  const origin = siteOrigin(req);
  const doc = new URL(req.url).searchParams.get("doc");
  const body = doc === "server" ? authorizationServerMetadata(origin) : protectedResourceMetadata(origin);
  return Response.json(body, { headers: { "Cache-Control": "public, max-age=3600", "Access-Control-Allow-Origin": "*" } });
}

export function OPTIONS() {
  return new Response(null, {
    status: 204,
    headers: { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "GET, OPTIONS" },
  });
}
