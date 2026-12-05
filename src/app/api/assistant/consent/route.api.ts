// The web app's consent screen (#/assistant-consent/<id>): GET says who's asking and what this account can allow;
// POST is the lifter's Allow or Deny and answers where to send the browser (src/server/assistantAuth.ts). Signed in with
// the app's Bearer session, never a cookie, so another site can't approve for the lifter. Server build only.
import { preflight, readJson, reply, signedIn } from "@/server/accountHttp";
import { consentInfo, decide, siteOrigin, type Decision } from "@/server/assistantAuth";

export const OPTIONS = preflight;

export async function GET(req: Request) {
  const s = await signedIn(req);
  if (s instanceof Response) return s;
  const info = await consentInfo(s.accountId, new URL(req.url).searchParams.get("id"));
  return info ? reply(req, 200, info) : reply(req, 404, { error: "expired" });
}

export async function POST(req: Request) {
  const s = await signedIn(req);
  if (s instanceof Response) return s;
  const body = (await readJson(req, 2_000)) as (Decision & { id?: unknown }) | undefined;
  if (!body || typeof body !== "object") return reply(req, 400, { error: "Bad request" });
  const r = await decide(s.accountId, body.id, { ...body, allow: body.allow === true }, siteOrigin(req));
  return "error" in r ? reply(req, r.error === "expired" ? 404 : 403, r) : reply(req, 200, r);
}
