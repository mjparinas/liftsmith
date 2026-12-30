// POST /api/coach-ai/pass/ {plan: monthly | annual, installId?}: a Stripe Checkout page for the Coach AI Pass
// (src/server/coachAiPass.ts, docs/decisions/money.md "Coach AI Pass"). Signed in only; 503 until Stripe and both Pass
// prices (STRIPE_PRICE_COACH_AI_MONTHLY, STRIPE_PRICE_COACH_AI_ANNUAL) are set, 409 when the account already has one.
// Server build only.
import { preflight, readJson, reply, signedIn } from "@/server/accountHttp";
import { accountInfo } from "@/server/accounts";
import { coachAiPrices, hasCoachAiPass } from "@/server/coachAiPass";
import { rateLimit } from "@/server/db";
import { checkoutUrl, stripeConfig } from "@/server/stripe";
import { isMinor } from "@/server/teams";

export const OPTIONS = preflight;
const SAFE_ID = /^[A-Za-z0-9_-]{8,64}$/;

export async function POST(req: Request) {
  const cfg = stripeConfig();
  if (!cfg || !coachAiPrices()) return reply(req, 503, { error: "The Coach AI Pass isn't on sale yet." });
  const s = await signedIn(req);
  if (s instanceof Response) return s;
  if (!(await rateLimit(`coachai-pass:${s.accountId}`, 20, 3_600_000).catch(() => true)))
    return reply(req, 429, { error: "Too many tries. Wait a few minutes." });
  const b = ((await readJson(req)) ?? {}) as { plan?: unknown; installId?: unknown };
  const plan = b.plan === "annual" || b.plan === "monthly" ? b.plan : null;
  if (!plan) return reply(req, 400, { error: "Pick a plan" });
  if (await isMinor(s.accountId)) return reply(req, 403, { error: "minor" });
  if (await hasCoachAiPass(s.accountId)) return reply(req, 409, { error: "already" });
  const a = await accountInfo(s.accountId);
  if (!a) return reply(req, 401, { error: "Signed out. Sign in again." });
  try {
    const url = await checkoutUrl(cfg, {
      accountId: s.accountId,
      email: a.email,
      plan,
      installId: typeof b.installId === "string" && SAFE_ID.test(b.installId) ? b.installId : null,
      code: null,
      trialDays: null,
      coachAi: true,
    });
    return reply(req, 200, { url });
  } catch {
    return reply(req, 502, { error: "Stripe didn't answer. Try again." });
  }
}
