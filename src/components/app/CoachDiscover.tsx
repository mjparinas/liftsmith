"use client";

// First-show discovery for Liftsmith coach: after the awards unlock, a dismissible card on Today and a one-shot
// "New for you" row on Done point at Ask now — the aha is a real try prompt and a confirm card, not a tour.
import { useEffect, useState, type CSSProperties } from "react";

import { loadChat, useCoachChat } from "@/lib/coachAi";
import { markCoachTipSeen, showCoachTip } from "@/lib/coachTip";
import { t } from "@/lib/i18n";
import { haptic, sound } from "@/lib/juice";

import { useCoachOn, openCoach } from "./CoachAiBubble";
import { Icon } from "./icons";
import { Mascot } from "./Mascot";
import { Button } from "./ui";

function askCoach() {
  markCoachTipSeen();
  haptic("tick");
  sound.pop();
  openCoach();
}

function dismiss() {
  haptic("tick");
  markCoachTipSeen();
}

/** Today's tip: once, until Got it or Ask now, and never after the chat already has a message. */
export function CoachDiscoverTip() {
  const on = useCoachOn();
  const messages = useCoachChat((s) => s.messages);
  const [show, setShow] = useState(false);

  useEffect(() => {
    loadChat();
    const hasMessages = useCoachChat.getState().messages.length > 0;
    if (hasMessages) markCoachTipSeen();
    setShow(showCoachTip({ coachOn: on, hasMessages }));
  }, [on]);

  useEffect(() => {
    if (messages.length > 0) {
      markCoachTipSeen();
      setShow(false);
    }
  }, [messages.length]);

  if (!show) return null;
  return (
    <div
      className="card animate-rise flex flex-wrap items-center gap-2 p-3"
      data-testid="coach-discover-tip"
      role="region"
      aria-label={t("lsc.tip.title")}
    >
      <Mascot mood="curious" size={32} className="mb-0.5 shrink-0" />
      <p className="min-w-0 flex-1 text-sm font-semibold leading-snug">{t("lsc.tip.title")}</p>
      <Button
        className="min-h-12 shrink-0"
        onClick={() => {
          askCoach();
          setShow(false);
        }}
      >
        {t("lsc.tip.ask")}
      </Button>
      <Button
        kind="quiet"
        className="min-h-12 shrink-0"
        onClick={() => {
          dismiss();
          setShow(false);
        }}
      >
        {t("lsc.tip.gotIt")}
      </Button>
    </div>
  );
}

/**
 * Done's unlock moment: when the first workout opens Awards, the same gate opens Liftsmith coach for signed-in
 * adults — one card in the New for you block (unlocks.ts / CoachAiBubble useCoachOn).
 */
export function CoachUnlockCard({ awardsJustOpened }: { awardsJustOpened: boolean }) {
  const on = useCoachOn();
  if (!awardsJustOpened || !on) return null;
  return (
    <div
      className="card animate-rise mt-3 flex flex-wrap items-center gap-2 p-3"
      style={{ animationDelay: "550ms", animationFillMode: "both" } as CSSProperties}
      data-testid="coach-unlock-card"
    >
      <Icon name="sparkle" size={20} className="shrink-0 text-violet" />
      <p className="min-w-0 flex-1 text-sm font-semibold leading-snug">{t("lsc.tip.title")}</p>
      <Button kind="ghost" className="min-h-12 shrink-0" onClick={askCoach}>
        {t("lsc.tip.ask")}
      </Button>
    </div>
  );
}

