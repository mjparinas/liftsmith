// POST /api/collect/: a batch of usage events from the app (src/lib/analytics.ts). Server build only (Vercel);
// the static export for the native shells leaves it out. Needs a database (DATABASE_URL or TURSO_DATABASE_URL).
import { after } from "next/server";

import { checkBatch, MAX_BATCH_BYTES } from "@/lib/analyticsSchema";
import { storeBatch, whereFrom } from "@/server/collect";
import { rateLimit } from "@/server/db";
import { clientIp, jsonWith, nativeCors } from "@/server/http";

const cors = (origin: string | null) => nativeCors(origin, "POST, OPTIONS");
const json = jsonWith;

export function OPTIONS(req: Request) {
  return new Response(null, { status: 204, headers: cors(req.headers.get("origin")) });
}

export async function POST(req: Request) {
  const h = cors(req.headers.get("origin"));
  if (Number(req.headers.get("content-length") ?? 0) > MAX_BATCH_BYTES) return json(413, { error: "Too large" }, h);
  let body: unknown;
  try {
    const raw = await req.text();
    if (raw.length > MAX_BATCH_BYTES) return json(413, { error: "Too large" }, h);
    body = JSON.parse(raw);
  } catch {
    return json(400, { error: "Not JSON" }, h);
  }
  const checked = checkBatch(body);
  if (!checked.ok) return json(400, { error: checked.error }, h);
  try {
    // Per install, and per address too, since the install id is whatever the caller says it is.
    const ip = clientIp(req);
    if (!(await rateLimit(`collect:${checked.batch.context.installId}`, 120, 3_600_000))) return json(429, { error: "Slow down" }, h);
    if (!(await rateLimit(`collect-ip:${ip}`, 600, 3_600_000))) return json(429, { error: "Slow down" }, h);
    const r = await storeBatch(checked.batch, whereFrom(req.headers), Date.now(), (task) => {
      try {
        after(task);
      } catch {
        // Outside a Next.js request context (e.g. unit tests): fall back to fire-and-forget.
        void task();
      }
    });
    return json(200, { ok: true, ...r }, h);
  } catch {
    // No database yet: the app keeps the events and tries again later.
    return json(503, { error: "Analytics storage is not configured" }, h);
  }
}
