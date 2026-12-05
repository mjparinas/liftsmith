// GET /api/assistant/links/: the AI assistants connected to this account (Settings › Connected apps). DELETE
// ?id=<link>: disconnects one (src/server/assistantAuth.ts). Server build only.
import { preflight, reply, signedIn } from "@/server/accountHttp";
import { disconnect, linksOf } from "@/server/assistantAuth";

export const OPTIONS = preflight;

export async function GET(req: Request) {
  const s = await signedIn(req);
  if (s instanceof Response) return s;
  return reply(req, 200, { links: await linksOf(s.accountId) });
}

export async function DELETE(req: Request) {
  const s = await signedIn(req);
  if (s instanceof Response) return s;
  const ok = await disconnect(s.accountId, new URL(req.url).searchParams.get("id"));
  return ok ? reply(req, 200, { ok: true }) : reply(req, 404, { error: "Not found" });
}
