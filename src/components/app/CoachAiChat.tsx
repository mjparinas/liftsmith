"use client";

// Liftsmith coach's chat (docs/decisions/liftsmith-coach.md): the thread, a card for every change it suggests
// (Apply / No thanks, or applied at once with Undo, or never, per Settings › Liftsmith coach), the credits line and
// what to do when they run out. One view, used in the phone's sheet (CoachAiBubble.tsx) and the desktop chat dock
// (ChatDock.tsx), so both always agree.
import { useEffect, useRef, useState, type FormEvent } from "react";

import { useAccount } from "@/lib/auth";
import {
  decide,
  loadChat,
  loadEarlierChat,
  noteInChat,
  PASS_PRICES,
  passCheckout,
  refreshCoachStatus,
  sendCoach,
  useCoachChat,
  type ChatAction,
  type ChatMessage,
  type CoachStatus,
  type Nav,
} from "@/lib/coachAi";
import { confirmMode } from "@/lib/coachAiRules";
import { num, t } from "@/lib/i18n";
import { PART_LABEL } from "@/lib/injury";
import { haptic, isNative, sound } from "@/lib/juice";
import { LABS } from "@/lib/labs";
import { OFFICIAL_BY_ID } from "@/lib/officialPlans";
import { PROGRAM_BY_ID } from "@/lib/programs";
import { useApp } from "@/lib/store";

import { Icon } from "./icons";
import { Mascot } from "./Mascot";
import { go } from "./router";
import { Button } from "./ui";

/** The card's title: what applying it does, in the lifter's words. */
export function actionLabel(a: Pick<ChatAction, "tool" | "args">): string {
  const args = a.args as Record<string, unknown>;
  switch (a.tool) {
    case "log_injury":
    case "heal_injury":
      return t(`lsc.act.${a.tool}`, { part: PART_LABEL[args.part as keyof typeof PART_LABEL] ?? String(args.part) });
    case "create_routine":
    case "pick_routine":
    case "delete_routine":
      return t(`lsc.act.${a.tool}`, { name: String(args.name ?? "") });
    case "save_official_plan":
      return t("lsc.act.save_official_plan", { name: OFFICIAL_BY_ID.get(String(args.planId))?.title ?? String(args.planId) });
    case "pick_program":
      return t("lsc.act.pick_program", { name: PROGRAM_BY_ID.get(String(args.programId) as never)?.name ?? String(args.programId) });
    case "set_minutes":
      return t("lsc.act.set_minutes", { count: Number(args.minutes) });
    case "set_lab": {
      const lab = LABS.find((l) => l.flag === args.lab);
      return t("lsc.act.set_lab", { name: lab ? t(`lab.${lab.key}.title`) : String(args.lab) });
    }
    default:
      return t(`lsc.act.${a.tool}`);
  }
}

/** The credits line under the box, or why a message can't be sent right now. */
function creditsLine(s: CoachStatus | null): { text: string; blocked: boolean } | null {
  if (!s) return null;
  const c = s.credits;
  if (c.blocked) return { text: t(`lsc.block.${c.blocked}`), blocked: true };
  if (c.source === "taste") return { text: t("lsc.credits.taste", { count: c.left }), blocked: false };
  if (c.warn) return { text: t("lsc.credits.low", { count: c.left, pool: c.pool }), blocked: false };
  return { text: t("lsc.credits.month", { count: c.left }), blocked: false };
}

const usd = (n: number) => num(n, { style: "currency", currency: "USD" });

const TRIES = ["today", "sore", "week", "short"] as const;

export function CoachAiChat({ mode, onNavigate }: { mode: "sheet" | "dock"; onNavigate?: () => void }) {
  const signedIn = useAccount((s) => !!s.account);
  const messages = useCoachChat((s) => s.messages);
  const more = useCoachChat((s) => s.more);
  const loadingOlder = useCoachChat((s) => s.loadingOlder);
  const busy = useCoachChat((s) => s.busy);
  const status = useCoachChat((s) => s.status);
  const undo = useCoachChat((s) => s.undo);
  const confirm = useApp((s) => confirmMode(s.profile.coachConfirm));
  const [text, setText] = useState("");
  const end = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const atEnd = useRef(true);
  const loadingOlderRef = useRef(false);

  useEffect(() => {
    loadChat();
    void refreshCoachStatus();
  }, []);
  const lastText = messages.at(-1)?.text;
  useEffect(() => {
    if (atEnd.current) end.current?.scrollIntoView?.({ block: "end" });
  }, [messages.length, lastText, busy]);
  // Undo shows for a few seconds after a change applied on its own.
  useEffect(() => {
    if (!undo) return;
    const id = window.setTimeout(() => useCoachChat.setState({ undo: null }), Math.max(0, undo.until - Date.now()));
    return () => window.clearTimeout(id);
  }, [undo]);

  const nav: Nav = (route, arg) => {
    onNavigate?.();
    go(route, arg);
  };

  const earlier = async () => {
    if (loadingOlderRef.current) return;
    loadingOlderRef.current = true;
    const el = box.current;
    const below = el ? el.scrollHeight - el.scrollTop : 0;
    const added = await loadEarlierChat();
    if (added && el) requestAnimationFrame(() => (el.scrollTop = el.scrollHeight - below));
    loadingOlderRef.current = false;
  };

  const onScroll = () => {
    const el = box.current;
    if (!el) return;
    atEnd.current = el.scrollHeight - el.scrollTop - el.clientHeight < 48;
    if (more && !loadingOlder && el.scrollTop < 72) void earlier();
  };

  const send = async (words: string) => {
    if (!words.trim() || busy) return;
    haptic("tap");
    sound.pop();
    setText("");
    atEnd.current = true;
    const err = await sendCoach(words, nav);
    if (err) {
      sound.error();
      noteInChat(err === "credits" ? (creditsLine(useCoachChat.getState().status)?.text ?? t("lsc.err.model")) : t(`lsc.err.${err}`));
    }
  };
  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    void send(text);
  };

  const line = creditsLine(status);
  const blocked = !signedIn || !!line?.blocked;
  // Sheet mode fills the pinned sheet (CoachAiBubble): only the message list scrolls, so the composer stays above
  // the phone's nav bar. Dock mode keeps a fixed window height from ChatDock.
  const height = mode === "dock" ? "h-full" : "min-h-0 flex-1";

  return (
    <div className={`flex ${height} flex-col`} data-testid="coach-ai-chat">
      {more && (
        <Button kind="quiet" className="mx-3 mt-2 shrink-0 self-center" onClick={() => void earlier()} disabled={loadingOlder}>
          {t("trn.older")}
        </Button>
      )}
      <div
        ref={box}
        onScroll={onScroll}
        className="min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain px-3 py-3"
        aria-live="polite"
        role="region"
        tabIndex={0}
        aria-label={t("lsc.name")}
      >
        {messages.length === 0 && (
          <div className="px-1 pt-2">
            <p className="font-semibold">{t("lsc.empty.title")}</p>
            <p className="mt-1 text-sm text-muted">{t("lsc.empty.body")}</p>
            {!blocked && (
              <div className="mt-3 flex flex-wrap gap-2">
                {TRIES.map((k) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => void send(t(`lsc.try.${k}`))}
                    className="press rounded-full border border-line bg-surface px-3.5 py-2 text-left text-sm text-ink hover:border-accent/40"
                  >
                    {t(`lsc.try.${k}`)}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
        {messages.map((m) => (
          <Bubble key={m.id} m={m} confirm={confirm} nav={nav} />
        ))}
        {busy && messages.at(-1)?.role !== "assistant" && (
          <p className="flex items-center gap-2 px-1 text-sm text-muted" role="status">
            <Mascot mood="curious" size={28} className="-my-1 shrink-0" />
            {t("lsc.thinking")}
          </p>
        )}
        <div ref={end} />
      </div>
      {undo && (
        <div className="mx-3 mb-2 flex items-center gap-3 rounded-2xl border border-line bg-raised px-3 py-2 text-sm" role="status">
          <span className="min-w-0 flex-1 truncate">{t("lsc.appliedToast", { what: undo.label })}</span>
          <button type="button" onClick={undo.run} className="press min-h-11 px-2 font-semibold text-accent">
            {t("lsc.undo")}
          </button>
        </div>
      )}
      <div className="shrink-0 border-t border-line/70 px-3 pb-3 pt-2">
        {!signedIn ? (
          <p className="py-2 text-sm text-muted">{t("lsc.set.signIn")}</p>
        ) : line?.blocked && status ? (
          <OutOfCredits status={status} nav={nav} />
        ) : (
          <form onSubmit={onSubmit} className="flex items-end gap-2">
            <label className="min-w-0 flex-1">
              <span className="sr-only">{t("lsc.placeholder")}</span>
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value.slice(0, 2_000))}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    void send(text);
                  }
                }}
                rows={1}
                placeholder={t("lsc.placeholder")}
                className="max-h-32 min-h-11 w-full resize-none rounded-2xl border border-line bg-surface px-3.5 py-2.5 text-ink placeholder:text-faint focus:border-accent/60"
              />
            </label>
            <button
              type="submit"
              disabled={busy || !text.trim()}
              aria-label={t("lsc.send")}
              className="btn-primary press flex size-11 shrink-0 items-center justify-center rounded-2xl disabled:opacity-40"
            >
              <Icon name="send" size={20} />
            </button>
          </form>
        )}
        <p className="mt-1.5 flex flex-wrap justify-between gap-x-3 text-xs text-muted">
          <span>{t("lsc.disclaimer")}</span>
          {line && !line.blocked && <span className="tabular-nums">{line.text}</span>}
        </p>
      </div>
    </div>
  );
}

function Bubble({ m, confirm, nav }: { m: ChatMessage; confirm: "ask" | "approve" | "deny"; nav: Nav }) {
  const mine = m.role === "user";
  const coach = !mine && !m.system;
  return (
    <div className={`flex flex-col ${mine ? "items-end" : "items-start"}`}>
      <p className="sr-only">{mine ? t("lsc.you") : t("lsc.name")}</p>
      <div className={`flex max-w-[88%] items-end gap-2 ${mine ? "flex-row-reverse" : ""}`}>
        {coach && <Mascot mood="curious" size={28} className="mb-0.5 shrink-0" />}
        <div
          className={`min-w-0 whitespace-pre-wrap break-words rounded-2xl px-3.5 py-2 ${mine ? "bg-accent/15 text-ink" : m.system ? "border border-line text-muted" : "card"}`}
        >
          {m.text}
        </div>
      </div>
      {!!m.actions?.length && (
        <ul className="mt-2 w-full max-w-[88%] space-y-2">
          {m.actions.map((a) => (
            <ActionCard key={a.id} messageId={m.id} a={a} confirm={confirm} nav={nav} />
          ))}
        </ul>
      )}
    </div>
  );
}

function ActionCard({ messageId, a, confirm, nav }: { messageId: string; a: ChatAction; confirm: "ask" | "approve" | "deny"; nav: Nav }) {
  const [fail, setFail] = useState<string | null>(null);
  const answer = async (yes: boolean) => {
    const r = await decide(messageId, a.id, yes, nav);
    if (r && !r.ok && r.why !== "deny") {
      sound.error();
      setFail(t(`lsc.fail.${r.why === "busy" ? "notFound" : r.why}`));
    } else if (r?.ok) haptic("success");
  };
  return (
    <li className="card card-tint rounded-2xl p-3" style={{ ["--tint" as string]: "var(--color-violet)" }}>
      <p className="flex items-center gap-2 font-semibold">
        <Icon name="sparkle" size={16} className="shrink-0 text-violet" />
        {actionLabel(a)}
      </p>
      {a.why && <p className="mt-1 text-sm text-muted">{a.why}</p>}
      {a.state === "pending" && confirm !== "deny" ? (
        <div className="mt-2 flex gap-2">
          <Button className="flex-1 !py-2" onClick={() => void answer(true)}>
            {t("lsc.apply")}
          </Button>
          <Button kind="ghost" className="flex-1 !py-2" onClick={() => void answer(false)}>
            {t("lsc.dismiss")}
          </Button>
        </div>
      ) : (
        a.state !== "pending" && (
          <p className={`mt-1.5 text-sm font-medium ${a.state === "applied" ? "text-good" : "text-muted"}`}>
            {a.state === "failed" ? (fail ?? t("lsc.fail.notFound")) : t(`lsc.state.${a.state}`)}
          </p>
        )
      )}
    </li>
  );
}

/** Out of credits: Pro for free lifters, the Pass for Pro lifters, or when they come back. */
function OutOfCredits({ status, nav }: { status: CoachStatus; nav: Nav }) {
  const c = status.credits;
  const [busy, setBusy] = useState(false);
  const buy = async (plan: "monthly" | "annual") => {
    setBusy(true);
    const url = await passCheckout(plan);
    setBusy(false);
    if (url) window.location.assign(url);
    else noteInChat(t("lsc.err.busy"));
  };
  return (
    <div className="space-y-2 py-1">
      <p className="text-sm">{c.blocked ? t(`lsc.block.${c.blocked}`) : null}</p>
      {!status.pro && c.blocked === "taste" && (
        <Button className="w-full" icon="sparkle" onClick={() => nav("pro", "liftsmithCoach")}>
          {t("lsc.getPro")}
        </Button>
      )}
      {status.pro && !status.pass && c.blocked === "month" && (
        <div className="rounded-2xl border border-line p-3">
          <p className="font-semibold">{t("lsc.pass.title")}</p>
          <p className="mt-0.5 text-sm text-muted">{t("lsc.pass.body")}</p>
          <p className="mt-0.5 text-sm text-muted">
            {t("lsc.pass.prices", { monthly: usd(PASS_PRICES.monthly), annual: usd(PASS_PRICES.annual) })}
          </p>
          {status.webPass && !isNative() ? (
            <div className="mt-2 flex gap-2">
              <Button className="flex-1 !py-2" disabled={busy} onClick={() => void buy("monthly")}>
                {t("lsc.pass.buy")}
              </Button>
              <Button kind="ghost" className="flex-1 !py-2" disabled={busy} onClick={() => void buy("annual")}>
                {usd(PASS_PRICES.annual)}
              </Button>
            </div>
          ) : (
            <p className="mt-2 text-sm font-medium text-muted">{t("lsc.pass.soon")}</p>
          )}
        </div>
      )}
    </div>
  );
}
