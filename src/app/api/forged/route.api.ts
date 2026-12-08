// Public Forged flipbook links (src/server/forgedLinks.ts). Signed in only. Server build only.
// POST: publish a sanitized year snapshot. DELETE ?id=: remove one.
import { preflight, readJson, reply, signedIn } from "@/server/accountHttp";
import { createForgedLink, deleteForgedLink, forgedUrl, isId, MAX_BODY, parseCreateRequest } from "@/server/forgedLinks";

export const OPTIONS = preflight;

export async function POST(req: Request) {
  const s = await signedIn(req);
  if (s instanceof Response) return s;
  const body = await readJson(req, MAX_BODY);
  if (body === undefined) return reply(req, 413, { error: "The story is too big." });
  const parsed = parseCreateRequest(body);
  if ("error" in parsed) return reply(req, 400, parsed);
  const made = await createForgedLink(s.accountId, parsed);
  if (made === "slow") return reply(req, 429, { error: "slow" });
  if (made === "full") return reply(req, 409, { error: "full" });
  return reply(req, 200, {
    link: { id: made.id, year: made.year, createdAt: made.createdAt, url: forgedUrl(made.id) },
  });
}

export async function DELETE(req: Request) {
  const s = await signedIn(req);
  if (s instanceof Response) return s;
  const id = new URL(req.url).searchParams.get("id");
  if (!isId(id)) return reply(req, 400, { error: "Bad request." });
  await deleteForgedLink(s.accountId, id);
  return reply(req, 200, { ok: true });
}
