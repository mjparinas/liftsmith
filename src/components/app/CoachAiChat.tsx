"use client";

// Liftsmith coach's chat (docs/decisions/liftsmith-coach.md): the thread, a card for every change it suggests
// (Apply / No thanks, or applied at once with Undo, or never, per Settings › Liftsmith coach), the credits line and
// what to do when they run out. One view, used in the phone's sheet (CoachAiBubble.tsx) and the desktop chat dock
// (ChatDock.tsx), so both always agree.
import { Fragment, useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";

import { useAccount } from "@/lib/auth";
import { showsChatDay } from "@/lib/chatTime";
import {
  armUndoClear,
  coachFollowUps,
  coachTries,
  decide,
  loadChat,
  loadEarlierChat,
  noteInChat,
  PASS_PRICES,
  passCheckout,
  refreshCoachStatus,
  sendCoach,
  stopCoach,
  useCoachChat,
  type ChatAction,
  type ChatMessage,
  type CoachStatus,
  type Nav,
} from "@/lib/coachAi";
import { confirmMode } from "@/lib/coachAiRules";
import { EXERCISE_BY_ID } from "@/lib/exercises";
import { num, t } from "@/lib/i18n";
import { PART_LABEL } from "@/lib/injury";
import { haptic, isNative, sound } from "@/lib/juice";
import { LABS } from "@/lib/labs";
import { useDesktop } from "@/lib/layout";
import { OFFICIAL_BY_ID } from "@/lib/officialPlans";
import { PROGRAM_BY_ID } from "@/lib/programs";
import { listen, speechAvailable, stopListening } from "@/lib/speech";
import { useApp } from "@/lib/store";

import { CARD_TITLE } from "../titles";
import { ChatDayPill, ChatTime } from "./ChatDay";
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
    case "log_weigh_in": {
      const unit = useApp.getState().profile.unit === "lb" ? "lb" : "kg";
      const w = Number(args.weight);
      return t("lsc.act.log_weigh_in", { weight: `${Number.isFinite(w) ? w : args.weight} ${unit}` });
    }
    case "swap_exercise": {
      const id = String(args.to ?? "");
      return t("lsc.act.swap_exercise", { name: EXERCISE_BY_ID.get(id)?.name ?? id });
    }
    case "short_on_time":
      return t("lsc.act.short_on_time", { count: Number(args.minutes) });
    case "add_exercise": {
      const id = String(args.exercise ?? "");
      return t("lsc.act.add_exercise", { name: EXERCISE_BY_ID.get(id)?.name ?? id });
    }
    case "move_exercise": {
      const id = String(args.exercise ?? "");
      return t("lsc.act.move_exercise", { name: EXERCISE_BY_ID.get(id)?.name ?? id });
    }
    case "set_gym":
      return t("lsc.act.set_gym", { name: String(args.name ?? "") });
    case "rate_pain":
      return t("lsc.act.rate_pain", { part: PART_LABEL[args.part as keyof typeof PART_LABEL] ?? String(args.part) });
    case "set_injury_rule":
      return t("lsc.act.set_injury_rule", { part: PART_LABEL[args.part as keyof typeof PART_LABEL] ?? String(args.part) });
    case "start_return":
      return t("lsc.act.start_return", { part: PART_LABEL[args.part as keyof typeof PART_LABEL] ?? String(args.part) });
    case "edit_routine":
    case "save_today_routine":
      return t(`lsc.act.${a.tool}`, { name: String(args.name ?? "") });
    case "star_exercise":
    case "mark_unavailable": {
      const id = String(args.exercise ?? "");
      return t(`lsc.act.${a.tool}`, { name: EXERCISE_BY_ID.get(id)?.name ?? id });
    }
    case "save_library_routine":
      return t("lsc.act.save_library_routine", { name: String(args.title ?? "") });
    case "fix_plateau": {
      const id = String(args.exercise ?? "");
      return id ? t("lsc.act.fix_plateau", { name: EXERCISE_BY_ID.get(id)?.name ?? id }) : t("lsc.act.fix_plateauAny");
    }
    default:
      return t(`lsc.act.${a.tool}`);
  }
}

/** The credits line under the box, a soon-out warning, or why a message can't be sent right now. */
function creditsLine(s: CoachStatus | null): { text: string; blocked: boolean; soon?: boolean } | null {
  if (!s) return null;
  const c = s.credits;
  if (c.unlimited) return { text: t("lsc.credits.unlimited"), blocked: false };
  if (c.blocked) return { text: t(`lsc.block.${c.blocked}`), blocked: true };
  const soon = c.warn || (c.left > 0 && c.left <= 2);
  if (soon && c.source === "taste") return { text: t("lsc.credits.soonTaste", { count: c.left }), blocked: false, soon: true };
  if (soon) return { text: t("lsc.credits.soon", { count: c.left, pool: c.pool }), blocked: false, soon: true };
  // Taste still names what's left; a healthy monthly pool stays quiet so the composer isn't chrome-heavy.
  if (c.source === "taste") return { text: t("lsc.credits.taste", { count: c.left }), blocked: false };
  return null;
}

const usd = (n: number) => num(n, { style: "currency", currency: "USD" });

export function CoachAiChat({ mode, onNavigate }: { mode: "sheet" | "dock"; onNavigate?: () => void }) {
  const signedIn = useAccount((s) => !!s.account);
  const messages = useCoachChat((s) => s.messages);
  const more = useCoachChat((s) => s.more);
  const loadingOlder = useCoachChat((s) => s.loadingOlder);
  const busy = useCoachChat((s) => s.busy);
  const status = useCoachChat((s) => s.status);
  const undo = useCoachChat((s) => s.undo);
  const lastFailed = useCoachChat((s) => s.lastFailed);
  const confirm = useApp((s) => confirmMode(s.profile.coachConfirm));
  const desktop = useDesktop();
  const [text, setText] = useState("");
  const [listening, setListening] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);
  const end = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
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
  // Grow with what's typed (same path as human CoachChat), then scroll inside the field.
  useEffect(() => {
    const el = input.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  }, [text]);
  // Sheet opens ready to ask; dock already has a focused window chrome.
  useEffect(() => {
    if (mode !== "sheet") return;
    const id = requestAnimationFrame(() => input.current?.focus());
    return () => cancelAnimationFrame(id);
  }, [mode]);
  // Undo after auto-apply: pause while the app is backgrounded so gym app-switching doesn't burn the window.
  useEffect(() => {
    if (!undo) return;
    return armUndoClear(undo.until, () => useCoachChat.setState({ undo: null }));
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
      setText(words);
      noteInChat(err === "credits" ? (creditsLine(useCoachChat.getState().status)?.text ?? t("lsc.err.model")) : t(`lsc.err.${err}`));
    }
  };
  const askVoice = async () => {
    if (busy || listening) {
      stopListening();
      setListening(false);
      return;
    }
    if (!(await speechAvailable())) {
      noteInChat(t("lsc.voice.off"));
      return;
    }
    setListening(true);
    try {
      const heard = await listen([]);
      const said = heard.guesses[0]?.trim();
      if (said) void send(said);
    } catch {
      noteInChat(t("lsc.voice.off"));
    } finally {
      setListening(false);
    }
  };
  const copyReply = async (id: string, words: string) => {
    try {
      await navigator.clipboard.writeText(words);
      setCopied(id);
    } catch {
      noteInChat(t("lsc.copyFail"));
    }
  };
  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    void send(text);
  };
  // Match human CoachChat: Enter sends only on desktop; on the phone the IME return key starts a new line.
  const onKey = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (!desktop || e.key !== "Enter" || e.shiftKey || e.nativeEvent.isComposing) return;
    e.preventDefault();
    void send(text);
  };

  const line = creditsLine(status);
  const blocked = !signedIn || !!line?.blocked;
  // One pending confirm at a time: later cards wait until the first is answered (or auto-applied).
  const activePendingId = messages.flatMap((m) => m.actions ?? []).find((a) => a.state === "pending")?.id;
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
        className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-3 py-3"
        aria-live="polite"
        role="region"
        tabIndex={0}
        aria-label={t("lsc.name")}
      >
        {messages.length === 0 && (
          <div className="px-1 pt-1" data-testid="coach-empty">
            <p className={CARD_TITLE}>{t("lsc.empty.title")}</p>
            <p className="mt-1.5 text-sm leading-snug text-muted">{t("lsc.empty.body")}</p>
            {!blocked && (
              // One primary try, one secondary — no chip wall. The pair follows the moment.
              <div className="mt-4 flex flex-col gap-2" role="group" aria-label={t("lsc.empty.title")}>
                {coachTries().map((k, i) => (
                  <button
                    key={k}
                    type="button"
                    disabled={busy}
                    onClick={() => void send(t(`lsc.try.${k}` as const))}
                    className={`press min-h-12 w-full rounded-2xl border px-3.5 py-3 text-left text-sm font-medium leading-snug text-ink hover:border-accent/40 disabled:opacity-40 ${
                      i === 0 ? "border-accent/50 bg-accent/10" : "border-line bg-surface"
                    }`}
                  >
                    {t(`lsc.try.${k}` as const)}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
        {messages.map((m, i) => (
          <Fragment key={m.id}>
            {showsChatDay(messages[i - 1]?.at, m.at) && <ChatDayPill at={m.at} />}
            <Bubble m={m} confirm={confirm} nav={nav} activePendingId={activePendingId} copied={copied} onCopy={copyReply} />
          </Fragment>
        ))}
        {!busy && !blocked && messages.at(-1)?.role === "assistant" && !messages.at(-1)?.system && !activePendingId && (
          <div className="flex flex-col gap-2" role="group" aria-label={t("lsc.follow")}>
            {coachFollowUps().map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => void send(t(`lsc.try.${k}` as const))}
                className="press min-h-12 w-full rounded-2xl border border-line bg-surface px-3.5 py-2 text-left text-sm font-medium text-ink"
              >
                {t(`lsc.try.${k}` as const)}
              </button>
            ))}
          </div>
        )}
        {lastFailed && !busy && (
          <Button kind="ghost" className="self-start" onClick={() => void send(lastFailed)}>
            {t("lsc.retry")}
          </Button>
        )}
        {busy && messages.at(-1)?.role !== "assistant" && (
          <p className="flex items-center gap-2 px-1 text-sm text-muted" role="status">
            <Mascot mood="curious" size={28} className="mb-0.5 shrink-0" />
            {t("lsc.thinking")}
          </p>
        )}
        <div ref={end} />
      </div>
      {line?.soon && (
        <p
          role="status"
          data-testid="coach-credits-soon"
          className="mx-3 mb-2 rounded-2xl border border-warn/40 bg-warn/10 px-3 py-2 text-sm leading-snug text-warn"
        >
          {line.text}
        </p>
      )}
      {undo && (
        <div
          className="mx-3 mb-2 flex min-h-12 items-center gap-3 rounded-2xl border border-line bg-raised px-3 py-1.5 text-sm"
          role="status"
        >
          <span className="min-w-0 flex-1 truncate">{t("lsc.appliedToast", { what: undo.label })}</span>
          <button type="button" onClick={undo.run} className="press min-h-12 shrink-0 px-3 font-semibold text-accent">
            {t("lsc.undo")}
          </button>
        </div>
      )}
      <div className="shrink-0 space-y-2 border-t border-line/70 px-3 pb-3 pt-2">
        <button
          type="button"
          className="press min-h-11 self-start text-sm font-semibold text-accent"
          onClick={() => {
            onNavigate?.();
            go("settings", "coach");
          }}
        >
          {t("lsc.settingsLink")}
        </button>
        {!signedIn ? (
          <p className="py-2 text-sm text-muted">{t("lsc.set.signIn")}</p>
        ) : line?.blocked && status ? (
          <OutOfCredits status={status} nav={nav} />
        ) : (
          <form onSubmit={onSubmit} className="flex items-end gap-2">
            {/* Focus ring lives on the rounded label (same pattern as CoachChat); kill the global
                :focus-visible outline + bg box-shadow on the rectangular textarea so they don't
                draw a sharp black box around the pill. */}
            <label className="flex min-h-12 min-w-0 flex-1 items-end rounded-2xl border border-line bg-surface px-3.5 focus-within:border-accent focus-within:outline focus-within:outline-2 focus-within:outline-offset-1 focus-within:outline-accent/40">
              <span className="sr-only">{t("lsc.placeholder")}</span>
              <textarea
                ref={input}
                value={text}
                onChange={(e) => setText(e.target.value.slice(0, 2_000))}
                onKeyDown={onKey}
                rows={1}
                enterKeyHint={desktop ? "send" : "enter"}
                autoComplete="off"
                autoCorrect="on"
                placeholder={t("lsc.placeholder")}
                className="max-h-32 min-h-12 w-full resize-none bg-transparent py-3 text-base leading-snug text-ink placeholder:text-faint focus-visible:shadow-none! focus-visible:outline-none!"
              />
            </label>
            <button
              type="button"
              onClick={() => void askVoice()}
              disabled={busy && !listening}
              aria-label={listening ? t("lsc.voice.stop") : t("lsc.voice")}
              aria-pressed={listening}
              className="press flex size-12 shrink-0 items-center justify-center rounded-2xl border border-line bg-surface disabled:opacity-40"
            >
              <Icon name="mic" size={20} />
            </button>
            {busy ? (
              <button
                type="button"
                onClick={() => stopCoach()}
                aria-label={t("lsc.stop")}
                className="press flex size-12 shrink-0 items-center justify-center rounded-2xl border border-line bg-surface"
              >
                <Icon name="stop" size={20} />
              </button>
            ) : (
              <button
                type="submit"
                disabled={busy || !text.trim()}
                aria-label={t("lsc.send")}
                className="btn-primary press flex size-12 shrink-0 items-center justify-center rounded-2xl disabled:opacity-40"
              >
                <Icon name="send" size={20} />
              </button>
            )}
          </form>
        )}
        {/* Meta sits under the composer as support, not competing for the same row as Send. */}
        <div className="flex flex-col gap-0.5 text-xs leading-snug text-muted">
          <p>{t("lsc.disclaimer")}</p>
          {line && !line.blocked && !line.soon && <p className="tabular-nums">{line.text}</p>}
        </div>
      </div>
    </div>
  );
}

function Bubble({
  m,
  confirm,
  nav,
  activePendingId,
  copied,
  onCopy,
}: {
  m: ChatMessage;
  confirm: "ask" | "approve" | "deny";
  nav: Nav;
  activePendingId?: string;
  copied: string | null;
  onCopy: (id: string, words: string) => void;
}) {
  const mine = m.role === "user";
  const coach = !mine && !m.system;
  return (
    <div className={`flex flex-col ${mine ? "items-end" : "items-start"}`}>
      <p className="sr-only">{mine ? t("lsc.you") : t("lsc.name")}</p>
      <div className={`flex max-w-[88%] items-end gap-2 ${mine ? "flex-row-reverse" : ""}`}>
        {coach && <Mascot mood="curious" size={28} className="mb-0.5 shrink-0" />}
        <div
          className={`min-w-0 whitespace-pre-wrap break-words rounded-2xl px-3.5 py-2.5 leading-snug ${mine ? "bg-accent/15 text-ink" : m.system ? "border border-line text-sm text-muted" : "card"}`}
        >
          {m.text}
          <ChatTime at={m.at} align="end" />
        </div>
      </div>
      {coach && m.text && (
        <button type="button" className="press mt-1 min-h-11 px-1 text-xs font-semibold text-muted" onClick={() => onCopy(m.id, m.text)}>
          {copied === m.id ? t("lsc.copied") : t("lsc.copy")}
        </button>
      )}
      {!!m.actions?.length && (
        <ul className="mt-2.5 w-full max-w-[88%] space-y-2">
          {m.actions.map((a) => (
            <ActionCard
              key={a.id}
              messageId={m.id}
              a={a}
              confirm={confirm}
              nav={nav}
              waiting={a.state === "pending" && confirm !== "deny" && a.id !== activePendingId}
            />
          ))}
        </ul>
      )}
    </div>
  );
}

function ActionCard({
  messageId,
  a,
  confirm,
  nav,
  waiting,
}: {
  messageId: string;
  a: ChatAction;
  confirm: "ask" | "approve" | "deny";
  nav: Nav;
  waiting?: boolean;
}) {
  const [fail, setFail] = useState<string | null>(null);
  const [working, setWorking] = useState(false);
  const answer = async (yes: boolean) => {
    if (working) return;
    setWorking(true);
    try {
      const r = await decide(messageId, a.id, yes, nav);
      if (r && !r.ok && r.why !== "deny") {
        sound.error();
        setFail(t(`lsc.fail.${r.why === "busy" ? "notFound" : r.why}`));
      } else if (r?.ok) haptic("success");
    } finally {
      setWorking(false);
    }
  };
  return (
    <li className="min-w-0 rounded-2xl border border-line bg-raised/70 p-3" aria-busy={working || undefined}>
      <p className="break-words font-semibold leading-snug">{actionLabel(a)}</p>
      {a.why && <p className="mt-1 break-words text-sm leading-snug text-muted">{a.why}</p>}
      {waiting ? (
        <p className="mt-2 text-sm leading-snug text-muted">{t("lsc.wait")}</p>
      ) : a.state === "pending" && confirm === "deny" ? (
        <p className="mt-2 text-sm leading-snug text-muted">{t("lsc.denyNote")}</p>
      ) : a.state === "pending" ? (
        // Phone sheet: stack for one thumb + large text; dock has width for a side-by-side pair.
        <div className="mt-2.5 flex flex-col gap-2 sm:flex-row">
          <Button className="min-h-12 min-w-0 w-full sm:flex-1" disabled={working} onClick={() => void answer(true)}>
            {t("lsc.apply")}
          </Button>
          <Button kind="ghost" className="min-h-12 min-w-0 w-full sm:flex-1" disabled={working} onClick={() => void answer(false)}>
            {t("lsc.dismiss")}
          </Button>
        </div>
      ) : (
        <p
          className={`mt-2 text-sm font-medium leading-snug ${
            a.state === "applied" ? "text-good" : a.state === "failed" ? "text-bad" : "text-muted"
          }`}
          role={a.state === "failed" ? "alert" : undefined}
        >
          {a.state === "failed" ? (fail ?? t("lsc.fail.notFound")) : t(`lsc.state.${a.state}`)}
        </p>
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
            <div className="mt-2 flex flex-col gap-2 sm:flex-row">
              <Button className="min-h-12 min-w-0 flex-1" disabled={busy} onClick={() => void buy("monthly")}>
                {t("lsc.pass.buy")}
              </Button>
              <Button kind="ghost" className="min-h-12 min-w-0 flex-1" disabled={busy} onClick={() => void buy("annual")}>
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
