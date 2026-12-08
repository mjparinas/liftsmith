// Old addresses (/api/forged/page/?id=) send the browser on to the React flipbook at /forged/<id>/.
import { forgedPageRedirect } from "@/server/forgedLinks";

export const dynamic = "force-dynamic";

export function GET(req: Request) {
  const dest = forgedPageRedirect(req.url);
  if (!dest) {
    return new Response("Not found", { status: 404, headers: { "X-Robots-Tag": "noindex", "Cache-Control": "no-store" } });
  }
  return new Response(null, {
    status: 302,
    headers: {
      Location: dest,
      "X-Robots-Tag": "noindex",
      "Cache-Control": "public, max-age=300",
    },
  });
}
