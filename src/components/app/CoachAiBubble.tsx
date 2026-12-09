"use client";

// Liftsmith coach on phones and tablets (docs/decisions/liftsmith-coach.md): the kettlebell mascot as a round bubble at
// the bottom right on every screen with the tab bar, which opens the chat in a sheet. It folds into a slim tab on the
// screen's edge (Minimize in the sheet), and stays folded until tapped again. On the desktop layout the chat lives in
// the chat dock instead (ChatDock.tsx). Never over a workout, setup or the paywall: those screens have no tab bar.
import { useEffect, useState } from "react";

import { useAccount } from "@/lib/auth";
import { coachAvailable } from "@/lib/coachAi";
import { t } from "@/lib/i18n";
import { haptic, sound } from "@/lib/juice";
import { useApp } from "@/lib/store";

import { CoachAiChat } from "./CoachAiChat";
import { Mascot } from "./Mascot";
import type { Route } from "./router";
import { Sheet } from "./ui";
import { useUnlocked } from "./useUnlocked";

const MIN_KEY = "ls.coachAi.min";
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

function readMin(): boolean {
  try {
    return localStorage.getItem(MIN_KEY) === "1";
  } catch {
    return false;
  }
}

export function CoachAiBubble({ route }: { route: Route }) {
  const on = useCoachOn();
  const [open, setOpen] = useState(false);
  const [min, setMin] = useState(() => (typeof window === "undefined" ? false : readMin()));
  const fold = (v: boolean) => {
    setMin(v);
    try {
      localStorage.setItem(MIN_KEY, v ? "1" : "0");
    } catch {
      // Blocked storage: it unfolds again next launch.
    }
  };
  useEffect(() => {
    const onOpen = () => setOpen(true);
    window.addEventListener(OPEN_COACH, onOpen);
    return () => window.removeEventListener(OPEN_COACH, onOpen);
  }, []);
  // Settings › Liftsmith coach opens the sheet even before the bubble has appeared.
  const sheet = (
    <Sheet open={open} onClose={() => setOpen(false)} title={t("lsc.name")} pin>
      <div className="-mx-5 flex min-h-0 flex-1 flex-col" data-no-swipe>
        <CoachAiChat mode="sheet" onNavigate={() => setOpen(false)} />
      </div>
      {on && !min && (
        <button
          type="button"
          onClick={() => {
            fold(true);
            setOpen(false);
          }}
          className="press mt-1 min-h-11 w-full shrink-0 text-sm text-muted hover:text-ink"
        >
          {t("lsc.minimize")}
        </button>
      )}
    </Sheet>
  );
  if (!on) return sheet;
  // Today's Start button sits on the tab bar, so the bubble rides above it there.
  const lift = route === "today" ? "5.5rem" : "1rem";
  const openIt = () => {
    haptic("tick");
    sound.pop();
    setOpen(true);
  };
  return (
    <>
      {min ? (
        <button
          type="button"
          onClick={() => {
            fold(false);
            openIt();
          }}
          aria-label={t("lsc.open")}
          className="press fixed right-0 z-30 flex h-14 w-6 items-center justify-center rounded-l-xl border border-r-0 border-line bg-surface text-violet shadow-[var(--shadow)]"
          style={{ bottom: `calc(var(--nav-h) + ${lift})` }}
          data-testid="coach-ai-tab"
        >
          <Mascot mood="curious" size={22} className="-my-1" />
        </button>
      ) : (
        <button
          type="button"
          onClick={openIt}
          aria-label={t("lsc.open")}
          className="press fixed right-4 z-30 flex size-14 items-center justify-center rounded-full border border-line bg-surface shadow-[var(--shadow)]"
          style={{ bottom: `calc(var(--nav-h) + ${lift})` }}
          data-testid="coach-ai-bubble"
        >
          <Mascot mood="curious" size={44} className="-my-1" />
        </button>
      )}
      {sheet}
    </>
  );
}
