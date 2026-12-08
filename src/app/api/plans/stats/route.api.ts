// GET /api/plans/stats/: global Official Plans save/open counts for social proof on `#/plans`.
import { loadPlanStats } from "@/server/planStats";

export const dynamic = "force-dynamic";

export async function GET() {
  const stats = await loadPlanStats();
  return Response.json(
    { stats },
    { headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" } },
  );
}
