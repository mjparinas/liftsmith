// GET /forged/<id>/ (rewritten here): the public Forged flipbook. Plain HTML, no scripts (forgedLinks.ts).
import { getForgedLink, idFrom, PAGE_HEADERS, pageHtml } from "@/server/forgedLinks";
import { withPageInvite } from "@/server/siteFrame";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const id = idFrom(req);
  const link = await getForgedLink(id).catch(() => null);
  return new Response(withPageInvite(pageHtml(link), req), { status: link ? 200 : 404, headers: PAGE_HEADERS });
}
