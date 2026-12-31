// Caps on email sent to an address a stranger typed (sign-in codes to addresses with no account, reminder
// confirmations), so bots on many networks can't make Liftsmith email thousands of people. Existing accounts
// never come through the sign-in caps, so an attack that fills them can't keep a lifter out.
import { createHash } from "node:crypto";

import { rateLimit } from "./db";

const HOUR = 3_600_000;
const DAY = 24 * HOUR;

export const STRANGER_CAPS = { networkPerHour: 10, addressPerDay: 3, perHour: 30, perDay: 100 } as const;

export type StrangerMail = "code" | "confirm";

/** One IPv6 user usually holds a whole /64, so its addresses count as one network. */
export function network(ip: string): string {
  if (!ip.includes(":") || ip.includes(".")) return ip;
  const [head, tail] = ip.toLowerCase().split("::");
  const a = head ? head.split(":") : [];
  const b = tail ? tail.split(":") : [];
  const groups = tail === undefined ? a : [...a, ...Array<string>(Math.max(0, 8 - a.length - b.length)).fill("0"), ...b];
  return groups
    .slice(0, 4)
    .map((g) => g.replace(/^0+(?=.)/, ""))
    .join(":");
}

async function alertFull(kind: StrangerMail, now: number) {
  // Loaded here: alerts.ts pulls in the System checks, which import the sign-in code back.
  const { sendAlert } = await import("./alerts");
  await sendAlert(
    `mail-cap:${kind}`,
    {
      subject: kind === "code" ? "Sign-in codes to new addresses are capped" : "Reminder confirmations are capped",
      lines: [
        `The limit of ${STRANGER_CAPS.perHour} an hour or ${STRANGER_CAPS.perDay} a day was reached, so no more are being sent until it resets.`,
        kind === "code"
          ? "Lifters with an account still get their codes. This is either a bot or a very busy day."
          : "Signed-in lifters using their own address aren't affected. This is either a bot or a very busy day.",
      ],
    },
    { now },
  );
}

/**
 * Whether one more email may go to `email`, counting it if so. A network over its own limit is turned away before
 * it can use up the shared ones.
 */
export async function allowStrangerMail(kind: StrangerMail, email: string, ip: string | undefined, now = Date.now()): Promise<boolean> {
  const key = `mail-cap:${kind}`;
  if (ip && !(await rateLimit(`${key}:net:${network(ip)}`, STRANGER_CAPS.networkPerHour, HOUR, now))) return false;
  // Codes already have their own per-address limit (accounts.ts).
  if (kind === "confirm") {
    const address = createHash("sha256").update(email).digest("hex");
    if (!(await rateLimit(`${key}:to:${address}`, STRANGER_CAPS.addressPerDay, DAY, now))) return false;
  }
  if ((await rateLimit(`${key}:hour`, STRANGER_CAPS.perHour, HOUR, now)) && (await rateLimit(`${key}:day`, STRANGER_CAPS.perDay, DAY, now)))
    return true;
  await alertFull(kind, now);
  return false;
}
