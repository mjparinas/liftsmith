// POST /api/mcp/: the read-only MCP endpoint a connected AI assistant calls (src/server/assistantMcp.ts,
// docs/decisions/ai-assistant.md). Server build only.
import { siteOrigin } from "@/server/assistantAuth";
import { handleMcp, mcpPreflight } from "@/server/assistantMcp";

export const OPTIONS = mcpPreflight;

export function POST(req: Request) {
  return handleMcp(req, siteOrigin(req));
}

// No event stream: every answer comes back in the POST's own body.
export function GET() {
  return new Response(null, { status: 405, headers: { Allow: "POST, OPTIONS", "Access-Control-Allow-Origin": "*" } });
}

export const DELETE = GET;
