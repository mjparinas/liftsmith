// GET /api/assistant/authorize/: an AI assistant starts connecting (OAuth authorization request). Checks the assistant
// and the request, then sends the browser to the web app's consent screen (src/server/assistantAuth.ts). 20 an hour per
// network. Server build only.
import { hasDb } from "@/server/accountHttp";
import { limited } from "@/server/accounts";
import { authorize, siteOrigin } from "@/server/assistantAuth";

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/** A plain page for errors we can't send back to the assistant. No scripts, nothing loaded. */
function page(status: number, message: string): Response {
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Liftsmith</title><meta name="robots" content="noindex"></head><body style="font-family:system-ui,sans-serif;background:#0b0f17;color:#e8edf5;margin:0;padding:40px 20px"><main style="max-width:32rem;margin:auto"><h1 style="font-size:1.4rem">Couldn't connect the assistant</h1><p>${esc(message)}</p></main></body></html>`;
  return new Response(html, {
    status,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
      "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'",
    },
  });
}

export async function GET(req: Request) {
  if (!hasDb()) return page(503, "Accounts aren't set up yet.");
  if (await limited(req, "assistant-authorize", 20)) return page(429, "Too many tries from this network. Try again in an hour.");
  const r = await authorize(new URL(req.url).searchParams, siteOrigin(req));
  if (r.kind === "page") return page(r.status, r.message);
  return new Response(null, { status: 302, headers: { Location: r.url, "Cache-Control": "no-store" } });
}
