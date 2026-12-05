// Chat GIF search and trending via Giphy (src/server/giphy.ts). Signed in only. Server build only.
// GET ?q=<search>&offset=<n>: trending when q is empty. Rating is capped at pg on the server.
import { GIF_LIMITS } from "@/lib/gifs";
import { preflight, reply, signedIn } from "@/server/accountHttp";
import { rateLimit } from "@/server/db";
import { listGifs } from "@/server/giphy";

export const OPTIONS = preflight;

export async function GET(req: Request) {
  const s = await signedIn(req);
  if (s instanceof Response) return s;
  const q = new URL(req.url).searchParams;
  const now = Date.now();
  if (!(await rateLimit(`gifs:${s.accountId}`, GIF_LIMITS.searchPerHour, 3_600_000, now))) {
    return reply(req, 429, { error: "slow" });
  }
  const query = (q.get("q") ?? "").slice(0, GIF_LIMITS.query);
  const offset = Number(q.get("offset") ?? 0);
  const r = await listGifs(query, offset);
  return reply(req, 200, r);
}
