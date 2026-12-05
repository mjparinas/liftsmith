// The MCP endpoint (POST /api/mcp/, docs/decisions/ai-assistant.md): JSON-RPC 2.0 over Streamable HTTP, written by
// hand (the MCP SDK wants a zod version that conflicts with ours), stateless (no session id, no event stream: every
// answer is one JSON body). It speaks initialize, ping, tools/list and tools/call, and every tool only reads.
// Each request is checked in this order: the kill switch, the access token (assistantAuth.ts linkOf), an adult, then
// for a tool call Pro (lost Pro answers "needs Pro" and keeps the link) and the per-account limits.
import { APP_VERSION } from "@/lib/build";

import { accessFor } from "./access";
import { assistantOn, linkOf, resourceMetadataUrl, touchLink, type Link } from "./assistantAuth";
import { MAX_CHARS, ToolMessage, toolsFor } from "./assistantTools";
import { query, rateLimit } from "./db";
import { isMinor } from "./teams";

export const BODY_MAX = 8_000;
export const PER_HOUR = 60;
export const PER_DAY = 300;
/** Newest first; we answer with the client's version when we know it. */
export const PROTOCOL_VERSIONS = ["2025-11-25", "2025-06-18", "2025-03-26", "2024-11-05"];

const INSTRUCTIONS =
  "Liftsmith is the lifter's strength training app. These tools read their own training, read-only: start with get_overview, " +
  "then get_todays_plan, list_workouts, get_exercise_history, get_personal_bests, get_weekly_sets and get_coach_notes. Weights are in " +
  "the unit get_overview names. Liftsmith's plan already adapts to recovery and progress, so prefer explaining it over replacing it.";

const HEADERS = {
  "Cache-Control": "no-store",
  // Bearer tokens only, never cookies, so any origin may call (browser-based MCP clients and inspectors).
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Expose-Headers": "WWW-Authenticate",
};

export const mcpPreflight = () =>
  new Response(null, {
    status: 204,
    headers: {
      ...HEADERS,
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization, Mcp-Protocol-Version, Mcp-Session-Id",
      "Access-Control-Max-Age": "86400",
    },
  });

const json = (body: unknown, status = 200, extra: Record<string, string> = {}) =>
  Response.json(body, { status, headers: { ...HEADERS, ...extra } });

type Id = string | number | null;
const rpcError = (id: Id, code: number, message: string, status = 200) => json({ jsonrpc: "2.0", id, error: { code, message } }, status);
const rpcResult = (id: Id, result: unknown) => json({ jsonrpc: "2.0", id, result });
const toolText = (id: Id, text: string, isError: boolean) => rpcResult(id, { content: [{ type: "text", text }], isError });

/** The 401 that starts sign-in: it names our Protected Resource Metadata (RFC 9728, MCP authorization). */
export function unauthorized(origin: string, error?: "invalid_token"): Response {
  const parts = [`resource_metadata="${resourceMetadataUrl(origin)}"`, ...(error ? [`error="${error}"`] : [])];
  return json({ error: error ?? "unauthorized" }, 401, { "WWW-Authenticate": `Bearer ${parts.join(", ")}` });
}

async function emailOf(accountId: string): Promise<string | null> {
  const [r] = await query<{ email: string | null }>("SELECT email FROM accounts WHERE id = ?", [accountId]);
  return r?.email ? String(r.email) : null;
}

/** Under the account's hourly and daily limits for tool calls (counted only when they're under). */
async function withinLimits(accountId: string, now: number): Promise<boolean> {
  return (
    (await rateLimit(`mcp:h:${accountId}`, PER_HOUR, 3_600_000, now)) && (await rateLimit(`mcp:d:${accountId}`, PER_DAY, 86_400_000, now))
  );
}

async function callTool(link: Link, id: Id, params: Record<string, unknown>, now: number): Promise<Response> {
  const name = params.name;
  const tool = toolsFor(link.scopes).find((t) => t.name === name);
  if (!tool) return rpcError(id, -32602, `Unknown tool: ${typeof name === "string" ? name.slice(0, 60) : ""}`);
  const args = params.arguments && typeof params.arguments === "object" && !Array.isArray(params.arguments) ? params.arguments : {};
  // Losing Pro pauses reading; the link stays, so Pro coming back picks up where it was.
  if (!(await accessFor(link.accountId, await emailOf(link.accountId), now)).pro)
    return toolText(
      id,
      "Reading Liftsmith from an AI assistant needs Pro. The lifter can get it in the app under Settings › Pro; the connection stays.",
      true,
    );
  if (!(await withinLimits(link.accountId, now)))
    return toolText(
      id,
      `Too many requests: Liftsmith answers ${PER_HOUR} an hour and ${PER_DAY} a day for each lifter. Try again later.`,
      true,
    );
  try {
    const out = await tool.run({ accountId: link.accountId, scopes: link.scopes, now }, args as Record<string, unknown>);
    const text = JSON.stringify(out);
    if (text.length > MAX_CHARS) return toolText(id, `${text.slice(0, MAX_CHARS)}\n[Cut at ${MAX_CHARS} characters. Ask for less.]`, false);
    return toolText(id, text, false);
  } catch (e) {
    if (e instanceof ToolMessage) return toolText(id, e.message, true);
    throw e;
  }
}

/** One POST to /api/mcp/. */
export async function handleMcp(req: Request, origin: string, now = Date.now()): Promise<Response> {
  if (!(await assistantOn())) return json({ error: "Liftsmith's AI assistant connection is switched off for now." }, 503);
  const link = await linkOf(req, origin, now);
  if (!link) return req.headers.get("authorization") ? unauthorized(origin, "invalid_token") : unauthorized(origin);
  // An under-18 can't connect one; if a birth year or a school team says so later, reading stops.
  if (await isMinor(link.accountId, now)) return json({ error: "Not available for lifters under 18." }, 403);
  if (Number(req.headers.get("content-length") ?? 0) > BODY_MAX) return rpcError(null, -32600, "Request too large", 413);
  const raw = await req.text();
  if (raw.length > BODY_MAX) return rpcError(null, -32600, "Request too large", 413);
  let msg: unknown;
  try {
    msg = JSON.parse(raw);
  } catch {
    return rpcError(null, -32700, "Parse error", 400);
  }
  if (!msg || typeof msg !== "object" || Array.isArray(msg)) return rpcError(null, -32600, "One JSON-RPC message per request", 400);
  const m = msg as { jsonrpc?: unknown; id?: unknown; method?: unknown; params?: unknown };
  const id: Id = typeof m.id === "string" || typeof m.id === "number" ? m.id : null;
  if (m.jsonrpc !== "2.0") return rpcError(id, -32600, "Invalid request", 400);
  // A notification or a response from the client (no method, or no id) needs no answer.
  if (typeof m.method !== "string" || m.id === undefined) return new Response(null, { status: 202, headers: HEADERS });
  await touchLink(link, now).catch(() => undefined);
  const params = m.params && typeof m.params === "object" && !Array.isArray(m.params) ? (m.params as Record<string, unknown>) : {};
  switch (m.method) {
    case "initialize": {
      const asked = params.protocolVersion;
      return rpcResult(id, {
        protocolVersion: typeof asked === "string" && PROTOCOL_VERSIONS.includes(asked) ? asked : PROTOCOL_VERSIONS[0],
        capabilities: { tools: { listChanged: false } },
        serverInfo: { name: "liftsmith", title: "Liftsmith", version: APP_VERSION || "1" },
        instructions: INSTRUCTIONS,
      });
    }
    case "ping":
      return rpcResult(id, {});
    case "tools/list":
      return rpcResult(id, {
        tools: toolsFor(link.scopes).map((t) => ({
          name: t.name,
          title: t.title,
          description: t.description,
          inputSchema: t.inputSchema,
          annotations: { title: t.title, readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
        })),
      });
    case "tools/call":
      return callTool(link, id, params, now);
    case "resources/list":
      return rpcResult(id, { resources: [] });
    case "prompts/list":
      return rpcResult(id, { prompts: [] });
    default:
      return rpcError(id, -32601, "Method not found");
  }
}
