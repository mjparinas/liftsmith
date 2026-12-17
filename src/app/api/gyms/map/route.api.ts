// GET /api/gyms/map/?place=<id>: a gym's map picture, or ?ids=<id>.<id>…[&at=lat,lon]: numbered pins for several gyms
// (Find gyms near you, the city pages; areaMapPath). Either is from Mapbox, passed through so the gym pages' CSP (images only from
// our own origin) holds and the token stays on the server (src/server/gymMedia.ts, docs/decisions/gyms.md). 404 while
// MAPBOX_TOKEN isn't set. Kept a day in the browser and at the edge. Server build only.
import { rateLimit } from "@/server/db";
import { areaMapImage, mapImage, MAPS_PER_HOUR } from "@/server/gymMedia";
import { clientIp } from "@/server/http";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const ok = await rateLimit(`gyms:map:${clientIp(req)}`, MAPS_PER_HOUR, 3_600_000).catch(() => true);
  if (!ok) return new Response("Slow down", { status: 429, headers: { "Cache-Control": "no-store" } });
  const u = new URL(req.url).searchParams;
  const m = await (u.has("ids") ? areaMapImage(u.get("ids"), u.get("at")) : mapImage(u.get("place"))).catch(() => null);
  if (!m) return new Response("Not found", { status: 404, headers: { "Cache-Control": "public, max-age=300" } });
  return new Response(m.bytes, {
    headers: { "Content-Type": m.type, "Cache-Control": "public, max-age=86400, s-maxage=86400", "X-Content-Type-Options": "nosniff" },
  });
}
