// POST /api/feedback/: a report from the in-app feedback screen, emailed to the owner through Resend.
// Only in the server build (Vercel). The static export used for the native shells and CI leaves it out
// (see pageExtensions in next.config.ts). Needs RESEND_API_KEY and FEEDBACK_TO; FEEDBACK_FROM is optional.
import { checkFeedback, feedbackEmail, MAX_BODY } from "@/lib/feedbackServer";
import { rateLimit } from "@/server/db";
import { clientIp, jsonWith, nativeCors } from "@/server/http";
import { plainMail } from "@/server/reminderEmails";

const hits = new Map<string, number[]>();
const LIMIT = 10; // reports per address per hour

/** Shared across instances through the database; per instance only when the database can't answer. */
async function tooMany(ip: string, now: number): Promise<boolean> {
  try {
    return !(await rateLimit(`feedback:${ip}`, LIMIT, 3_600_000, now));
  } catch {
    const recent = (hits.get(ip) ?? []).filter((t) => now - t < 3_600_000);
    hits.set(ip, [...recent, now]);
    return recent.length >= LIMIT;
  }
}

const cors = (origin: string | null) => nativeCors(origin, "POST, OPTIONS");

const json = jsonWith;

export function OPTIONS(req: Request) {
  return new Response(null, { status: 204, headers: cors(req.headers.get("origin")) });
}

export async function POST(req: Request) {
  const h = cors(req.headers.get("origin"));
  if (Number(req.headers.get("content-length") ?? 0) > MAX_BODY) return json(413, { error: "Too large" }, h);

  const ip = clientIp(req);
  const now = Date.now();
  if (await tooMany(ip, now)) return json(429, { error: "Too many reports, try again later" }, h);

  let body: unknown;
  try {
    const raw = await req.text();
    if (raw.length > MAX_BODY) return json(413, { error: "Too large" }, h);
    body = JSON.parse(raw);
  } catch {
    return json(400, { error: "Not JSON" }, h);
  }
  const checked = checkFeedback(body);
  if (!checked.ok) return json(400, { error: checked.error }, h);

  const key = process.env.RESEND_API_KEY;
  const to = process.env.FEEDBACK_TO;
  // Not set up yet: the app keeps the report queued and retries later.
  if (!key || !to) return json(503, { error: "Feedback email is not configured" }, h);

  const mail = feedbackEmail(checked.item);
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json", "Idempotency-Key": `feedback-${checked.item.id}` },
    body: JSON.stringify({
      from: process.env.FEEDBACK_FROM ?? "Liftsmith feedback <onboarding@resend.dev>",
      to: to.split(",").map((s) => s.trim()),
      reply_to: checked.item.email,
      subject: mail.subject,
      text: mail.text,
      html: plainMail({
        subject: mail.subject,
        title: "New feedback",
        lines: mail.text.split("\n"),
        why: "Sent from the Liftsmith feedback form.",
      }).html,
      attachments: mail.attachments,
    }),
  });
  if (!r.ok) return json(502, { error: "Could not send" }, h);
  return json(200, { ok: true }, h);
}
