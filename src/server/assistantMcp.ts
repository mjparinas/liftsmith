// The MCP endpoint (POST /api/mcp/, docs/decisions/ai-assistant.md): the official MCP server
// (@modelcontextprotocol/server) over Streamable HTTP. Stateless, and every answer is one JSON body.
// It speaks the protocol; every tool only reads. Each request is checked in this order: the kill switch,
// the access token (assistantAuth.ts linkOf), an adult, then for a tool call Pro (lost Pro answers
// "needs Pro" and keeps the link) and the per-account limits.
import {
  createMcpHandler,
  fromJsonSchema,
  isLegacyRequest,
  McpServer,
  WebStandardStreamableHTTPServerTransport,
  type JsonSchemaType,
} from "@modelcontextprotocol/server";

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
  "then get_todays_plan, list_workouts, get_exercise_history, get_personal_bests, get_weekly_sets, get_coach_notes, get_training_context, " +
  "get_gyms, get_progress, get_stretches and get_custom_exercises. Weights are in the unit get_overview names. Body, recovery, injuries " +
  "and food are listed only when the lifter allowed them. Liftsmith's plan already adapts to recovery and progress, so prefer explaining it over replacing it.";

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

const toolText = (text: string, isError: boolean) => ({ content: [{ type: "text" as const, text }], isError });

function argsOf(args: unknown): Record<string, unknown> {
  return args && typeof args === "object" && !Array.isArray(args) ? (args as Record<string, unknown>) : {};
}

/** One MCP server for this link: only the tools its scopes allow, each read-only. */
function serverFor(link: Link, now: number): McpServer {
  const server = new McpServer(
    { name: "liftsmith", title: "Liftsmith", version: APP_VERSION || "1" },
    { instructions: INSTRUCTIONS, supportedProtocolVersions: PROTOCOL_VERSIONS },
  );
  for (const tool of toolsFor(link.scopes)) {
    server.registerTool(
      tool.name,
      {
        title: tool.title,
        description: tool.description,
        inputSchema: fromJsonSchema(tool.inputSchema as JsonSchemaType),
        annotations: { title: tool.title, readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
      },
      async (args) => {
        // Losing Pro pauses reading; the link stays, so Pro coming back picks up where it was.
        if (!(await accessFor(link.accountId, await emailOf(link.accountId), now)).pro)
          return toolText(
            "Reading Liftsmith from an AI assistant needs Pro. The lifter can get it in the app under Settings › Pro; the connection stays.",
            true,
          );
        if (!(await withinLimits(link.accountId, now)))
          return toolText(
            `Too many requests: Liftsmith answers ${PER_HOUR} an hour and ${PER_DAY} a day for each lifter. Try again later.`,
            true,
          );
        try {
          const out = await tool.run({ accountId: link.accountId, scopes: link.scopes, now }, argsOf(args));
          const text = JSON.stringify(out);
          if (text.length > MAX_CHARS)
            return toolText(`${text.slice(0, MAX_CHARS)}\n[Cut at ${MAX_CHARS} characters. Ask for less.]`, false);
          return toolText(text, false);
        } catch (e) {
          if (e instanceof ToolMessage) return toolText(e.message, true);
          throw e;
        }
      },
    );
  }
  return server;
}

function withCors(res: Response): Response {
  const headers = new Headers(res.headers);
  for (const [key, value] of Object.entries(HEADERS)) headers.set(key, value);
  return new Response(res.body, { status: res.status, statusText: res.statusText, headers });
}

/** A request the SDK can read: JSON content type, and the Accept values Streamable HTTP asks for when the client left them off. */
function forSdk(req: Request, raw: string): Request {
  const headers = new Headers(req.headers);
  if (!headers.get("content-type")) headers.set("content-type", "application/json");
  const accept = headers.get("accept") ?? "";
  if (!accept.includes("application/json") || !accept.includes("text/event-stream"))
    headers.set("accept", "application/json, text/event-stream");
  return new Request(req.url, { method: "POST", headers, body: raw });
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
  const m = msg as { jsonrpc?: unknown; id?: unknown; method?: unknown };
  const id: Id = typeof m.id === "string" || typeof m.id === "number" ? m.id : null;
  if (m.jsonrpc !== "2.0") return rpcError(id, -32600, "Invalid request", 400);
  // A notification or a response from the client (no method, or no id) needs no answer.
  if (typeof m.method !== "string" || m.id === undefined) return new Response(null, { status: 202, headers: HEADERS });
  await touchLink(link, now).catch(() => undefined);

  const forwarded = forSdk(req, raw);
  // 2025-era clients (Claude included) speak initialize. Answer those with one JSON body, as before.
  if (await isLegacyRequest(forwarded, undefined, { maxRequestBodySize: BODY_MAX })) {
    const server = serverFor(link, now);
    const transport = new WebStandardStreamableHTTPServerTransport({
      sessionIdGenerator: undefined,
      enableJsonResponse: true,
      maxRequestBodySize: BODY_MAX,
    });
    await server.connect(transport);
    try {
      return withCors(await transport.handleRequest(forwarded));
    } finally {
      await transport.close();
      await server.close();
    }
  }
  const handler = createMcpHandler(() => serverFor(link, now), {
    legacy: "stateless",
    responseMode: "json",
    maxRequestBodySize: BODY_MAX,
    // The json mode warning is expected: this endpoint never streams mid-call notifications.
    logger: {},
  });
  try {
    return withCors(await handler.fetch(forwarded));
  } finally {
    await handler.close();
  }
}
