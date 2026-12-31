"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

import { floatSupported, openFloat } from "@/lib/floatRest";
import { t } from "@/lib/i18n";
import { isNative } from "@/lib/juice";
import { useDesktop } from "@/lib/layout";
import { useApp } from "@/lib/store";
import { restClock } from "@/lib/tabTitle";

import { Button } from "../ui";

// Float the timer (floatRest.ts): one button on the rest card, desktop web app only, never during a set. The floating
// window is drawn by React into the other document, so its Skip rest and +30 s are the workout screen's own. It lives as
// long as this component, which the rest card holds: rest ending or the workout ending closes it.

export function FloatRest({ until, total, next, onSkip }: { until: number; total: number; next: string; onSkip: () => void }) {
  const desktop = useDesktop();
  const [win, setWin] = useState<Window | null>(null);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  useEffect(() => {
    if (!win) return;
    const gone = () => setWin(null);
    win.addEventListener("pagehide", gone);
    return () => {
      win.removeEventListener("pagehide", gone);
      win.close();
    };
  }, [win]);
  if (!desktop || isNative() || !floatSupported()) return null;
  const toggle = async () => {
    if (win) return setWin(null);
    try {
      const opened = await openFloat(t("workout.rest"));
      if (!opened) return;
      if (mounted.current) setWin(opened);
      else opened.close();
    } catch {
      // The browser said no (no click behind it, or a window already open elsewhere): the button stays.
    }
  };
  return (
    <>
      <Button kind="quiet" icon="clock" className="mt-2" onClick={() => void toggle()}>
        {win ? t("keys.floatOff") : t("keys.float")}
      </Button>
      {win && createPortal(<FloatBody win={win} until={until} total={total} next={next} onSkip={onSkip} />, win.document.body)}
    </>
  );
}

/** The floating window's page. It keeps its own clock, on rest's seconds, because the workout's stops in a hidden tab. */
function FloatBody({ win, until, total, next, onSkip }: { win: Window; until: number; total: number; next: string; onSkip: () => void }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    let id = 0;
    const tick = () => {
      const n = Date.now();
      setNow(n);
      if (until > n) id = win.setTimeout(tick, ((until - n) % 1000 || 1000) + 5);
    };
    tick();
    return () => win.clearTimeout(id);
  }, [win, until]);
  const left = Math.max(0, until - now);
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-2 bg-bg px-4 py-3 text-center text-ink">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-cyan">{t("workout.rest")}</p>
      <p role="timer" aria-label={t("workout.restLeft", { time: restClock(left) })} className="display text-5xl">
        {restClock(left)}
      </p>
      <div aria-hidden className="h-1.5 w-full overflow-hidden rounded-full bg-raised">
        <div className="h-full rounded-full bg-cyan" style={{ width: `${Math.min(100, (left / Math.max(1, total * 1000)) * 100)}%` }} />
      </div>
      <p className="text-sm text-muted">
        {t("workout.nextUp")} <span className="font-semibold text-ink">{next}</span>
      </p>
      <div className="flex w-full gap-2">
        <Button kind="ghost" icon="plus" className="flex-1" onClick={() => useApp.getState().addRest(30)} label={t("workout.add30")}>
          30 s
        </Button>
        <Button kind="ghost" className="flex-1" onClick={onSkip}>
          {t("workout.skipRest")}
        </Button>
      </div>
    </main>
  );
}
