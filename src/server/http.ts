// Small HTTP helpers shared by the API routes.
import { NATIVE_ORIGINS } from "@/lib/feedbackServer";

/** The caller's address: the first `x-forwarded-for` entry, which Vercel sets itself ("?" when there is none). */
export const clientIp = (req: Request): string => req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "?";

/**
 * CORS for the native shells, which call from their own origins; the website calls from its own and needs none.
 * Any other origin gets no headers.
 */
export function nativeCors(
  origin: string | null,
  methods: string,
  { headers = "Content-Type", maxAge }: { headers?: string; maxAge?: number } = {},
): Record<string, string> {
  if (!origin || !NATIVE_ORIGINS.has(origin)) return {};
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": methods,
    "Access-Control-Allow-Headers": headers,
    ...(maxAge ? { "Access-Control-Max-Age": String(maxAge) } : {}),
    Vary: "Origin",
  };
}

/** A JSON answer with the given status and headers (usually the CORS ones). */
export const jsonWith = (status: number, body: unknown, headers: Record<string, string>) => Response.json(body, { status, headers });

/** The body as JSON, or undefined when it is over `max` characters or not JSON. */
export async function readJson(req: Request, max = 8_000): Promise<unknown | undefined> {
  if (Number(req.headers.get("content-length") ?? 0) > max) return undefined;
  try {
    const raw = await req.text();
    return raw.length > max ? undefined : JSON.parse(raw);
  } catch {
    return undefined;
  }
}
