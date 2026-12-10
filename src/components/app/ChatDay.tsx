"use client";

// A centred day pill in a chat thread, shown above the first message of each local calendar day.
import { chatDayLabel, chatDayStamp, chatTimeLabel } from "@/lib/chatTime";

export function ChatDayPill({ at, item }: { at: number; item?: boolean }) {
  const inner = (
    <time dateTime={chatDayStamp(at)} className="rounded-full border border-line bg-raised px-2.5 py-0.5 text-xs font-medium text-muted">
      {chatDayLabel(at)}
    </time>
  );
  const cls = "flex justify-center py-1";
  return item ? (
    <li className={cls} data-testid="chat-day">
      {inner}
    </li>
  ) : (
    <div className={cls} data-testid="chat-day">
      {inner}
    </div>
  );
}

/** Clock time under a bubble. */
export function ChatTime({ at, align }: { at: number; align?: "start" | "end" }) {
  return (
    <time
      dateTime={new Date(at).toISOString()}
      data-testid="chat-time"
      className={`mt-1 block px-1 text-xs tabular-nums text-muted ${align === "end" ? "text-right" : "text-left"}`}
    >
      {chatTimeLabel(at)}
    </time>
  );
}
