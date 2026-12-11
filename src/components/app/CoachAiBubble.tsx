"use client";

// Liftsmith coach on phones and tablets (docs/decisions/liftsmith-coach.md): a kettlebell icon above the tab bar on
// every screen but Today (Today puts it in the header so it never fights Start workout), opening the chat in a sheet.
// On the desktop layout the chat lives in the chat dock instead (ChatDock.tsx). Never a floating chip over a workout,
// setup or the paywall: those screens have no tab bar. During a workout the rest-only kettlebell left of heart rate
// opens the same sheet.
// The chip stays off Forged so it never covers Next page.
import { useEffect, useState } from "react";

import { useAccount } from "@/lib/auth";
import { coachAvailable, loadChat, takeCoachOpen, useCoachChat } from "@/lib/coachAi";
import { t } from "@/lib/i18n";
import { haptic, sound } from "@/lib/juice";
import { useKeyboardViewport } from "@/lib/keyboard";
import { useApp } from "@/lib/store";

import { CoachAiChat } from "./CoachAiChat";
import { Mascot } from "./Mascot";
import type { Route } from "./router";
import { CountDot, Sheet } from "./ui";
import { useUnlocked } from "./useUnlocked";

/** The event Settings › Liftsmith coach sends to open the chat (the bubble's sheet, or the dock's window on desktop). */
export const OPEN_COACH = "ls:openCoach";
export function openCoach(): void {
  window.dispatchEvent(new Event(OPEN_COACH));
}

/**
 * Whether the coach's launcher shows: the flag on, signed in, an adult, and after the first finished workout (a new
 * lifter's first days stay quiet, docs/decisions/unlocks.md). Settings › Liftsmith coach is there from the start.
 */
export function useCoachOn(): boolean {
  const signedIn = useAccount((s) => !!s.account);
  const birthYear = useApp((s) => s.profile.birthYear);
  const unlocked = useUnlocked("awards");
  return unlocked && coachAvailable({ birthYear }, signedIn);
}

function openIt(): void {
  haptic("tick");
  sound.pop();
  openCoach();
}

function usePendingConfirm(): boolean {
  const pending = useCoachChat((s) => s.messages.some((m) => m.actions?.some((a) => a.state === "pending")));
  useEffect(() => {
    loadChat();
  }, []);
  return pending;
}

function PendingMark({ on }: { on: boolean }) {
  if (!on) return null;
  return <CountDot n={1} className="absolute -right-1 -top-1" />;
}

/** Today's header control: the kettlebell only, clear of Start workout. The name stays in the accessible label. */
export function TodayCoachAiChip() {
  const on = useCoachOn();
  const pending = usePendingConfirm();
  if (!on) return null;
  return (
    <button
      type="button"
      onClick={openIt}
      aria-label={pending ? t("lsc.openWaiting") : t("lsc.open")}
      // Desktop opens Liftsmith coach from the chat dock only (one control, one destination).
      className="press relative grid size-12 place-items-center rounded-full border border-line bg-surface desk:hidden"
      data-testid="coach-ai-today"
    >
      <PendingMark on={pending} />
      <Mascot mood="curious" size={26} className="mb-0.5 shrink-0" />
    </button>
  );
}

export function CoachAiBubble({ route }: { route: Route }) {
  const on = useCoachOn();
  const pending = usePendingConfirm();
  const [open, setOpen] = useState(() => takeCoachOpen());
  // Keep the pinned sheet inside the visible viewport while the Android / iOS keyboard is up (same path as CoachChat).
  useKeyboardViewport(open);
  useEffect(() => {
    const onOpen = () => {
      takeCoachOpen();
      setOpen(true);
    };
    window.addEventListener(OPEN_COACH, onOpen);
    return () => window.removeEventListener(OPEN_COACH, onOpen);
  }, []);
  // Non-Today chip floats above the tab bar: reserve space in .clear-nav so lists don't end under it.
  // Forged is a full-height flipbook whose Next page sits where the chip would land.
  const showChip = on && route !== "today" && route !== "workout" && route !== "forged" && !open;
  useEffect(() => {
    const root = document.documentElement;
    if (!showChip) {
      root.style.removeProperty("--coach-chip");
      return;
    }
    // Tall enough for the icon chip so lists clear it in portrait and landscape.
    root.style.setProperty("--coach-chip", "4.75rem");
    return () => {
      root.style.removeProperty("--coach-chip");
    };
  }, [showChip]);
  // Settings › Liftsmith coach opens the sheet even before the launcher has appeared.
  const sheet = (
    <Sheet open={open} onClose={() => setOpen(false)} title={t("lsc.name")} pin>
      <div className="-mx-5 flex min-h-0 flex-1 flex-col" data-no-swipe>
        <CoachAiChat mode="sheet" onNavigate={() => setOpen(false)} />
      </div>
    </Sheet>
  );
  // Today owns Start in the thumb zone: its header chip is the one launcher there. Elsewhere, a left icon chip
  // stays reachable without sitting on the primary action. Workout uses the rest-only header kettlebell, never a floating chip.
  // Forged keeps Next page clear of the chip.
  if (!on || route === "today" || route === "workout" || route === "forged") return sheet;
  return (
    <>
      {showChip && (
        <button
          type="button"
          onClick={openIt}
          aria-label={pending ? t("lsc.openWaiting") : t("lsc.open")}
          className="press fixed z-30 grid size-12 place-items-center rounded-full border border-line bg-surface shadow-[var(--shadow)]"
          style={{
            // Thumb-left on phones/tablets, clear of Start; landscape cutouts on both edges shrink the max width.
            left: "max(1rem, env(safe-area-inset-left, 0px))",
            bottom: "calc(var(--nav-h) + 0.75rem)",
          }}
          data-testid="coach-ai-bubble"
        >
          <PendingMark on={pending} />
          <Mascot mood="curious" size={28} className="mb-0.5 shrink-0" />
        </button>
      )}
      {sheet}
    </>
  );
}

/**
 * During rest only: Ask Liftsmith Coach as a kettlebell left of heart rate in the workout header, so it never sits
 * on Log set or takes a card of its own under the rest timer.
 */
export function WorkoutCoachAsk({ resting, finished }: { resting: boolean; finished: boolean }) {
  const on = useCoachOn();
  const pending = usePendingConfirm();
  if (!on || !resting || finished) return null;
  return (
    <button
      type="button"
      onClick={openIt}
      aria-label={pending ? t("lsc.openWaiting") : t("lsc.askRest")}
      className="press relative grid h-11 w-11 place-items-center rounded-full border border-line bg-surface text-muted hover:text-ink"
      data-testid="coach-ai-rest"
    >
      <PendingMark on={pending} />
      <Mascot mood="curious" size={22} className="mb-0.5 shrink-0" />
    </button>
  );
}
