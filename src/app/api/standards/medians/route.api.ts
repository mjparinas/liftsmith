// GET /api/standards/medians/: the dense sex-and-weight cells Forge Score compares against. Percentiles and
// counts only, the same table as /strength-standards/, without the all-weights row. Public, cached for an hour.
import { NATIVE_ORIGINS } from "@/lib/feedbackServer";
import { rateLimit } from "@/server/db";
import { medianSnapshot } from "@/server/standards";

export const dynamic = "force-dynamic";

function headers(origin: string | null): Record<string, string> {
  const h: Record<string, string> = { "Cache-Control": "public, max-age=3600" };
  if (origin && NATIVE_ORIGINS.has(origin))
    Object.assign(h, { "Access-Control-Allow-Origin": origin, "Access-Control-Allow-Methods": "GET, OPTIONS", Vary: "Origin" });
  return h;
}

export function OPTIONS(req: Request) {
  return new Response(null, { status: 204, headers: headers(req.headers.get("origin")) });
}

export async function GET(req: Request) {
  const h = headers(req.headers.get("origin"));
  try {
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "?";
    if (!(await rateLimit(`standards-ip:${ip}`, 300, 3_600_000))) return Response.json({ error: "Slow down" }, { status: 429, headers: h });
    return Response.json({ cells: await medianSnapshot() }, { headers: h });
  } catch {
    return Response.json({ error: "Standards are not available" }, { status: 503, headers: h });
  }
}
