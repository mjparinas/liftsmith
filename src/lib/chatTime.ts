// Chat timestamps and day separators (message time on each bubble, a centred day pill when the calendar day changes).
import { date } from "./i18n";
import { dayKey } from "./random";

/** True when two moments fall on the same local calendar day. */
export function sameChatDay(a: number, b: number): boolean {
  return dayKey(a) === dayKey(b);
}

/** A day pill sits above the first message, and again when the local day changes. */
export function showsChatDay(prevAt: number | undefined, at: number): boolean {
  return prevAt === undefined || !sameChatDay(prevAt, at);
}

/** The day pill's words, such as "Jan 1, 2027", in the current language. */
export function chatDayLabel(at: number): string {
  return date(at, { month: "short", day: "numeric", year: "numeric" });
}

/** A message's clock time, such as "9:41 AM", in the current language. */
export function chatTimeLabel(at: number): string {
  return date(at, { hour: "numeric", minute: "2-digit" });
}

/** Local calendar day for a `<time dateTime>` value. */
export function chatDayStamp(at: number): string {
  const d = new Date(at);
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}
