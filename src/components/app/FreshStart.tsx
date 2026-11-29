"use client";

import { useState } from "react";

import { daysLeft, easyWeek, offChoice } from "@/lib/freshStart";
import { t } from "@/lib/i18n";
import { haptic } from "@/lib/juice";
import { useApp } from "@/lib/store";

import { Icon } from "./icons";
import { Button, Sheet } from "./ui";

/**
 * Today's status during the easier week (freshStart.ts): a chip with the days left, which opens the one sheet that
 * explains it and offers Train as usual. Shown only while today's plan is actually eased (a routine runs as written).
 */
export function FreshStartChip({ now, eased }: { now: number; eased: boolean }) {
  const events = useApp((s) => s.events);
  const profile = useApp((s) => s.profile);
  const setProfile = useApp((s) => s.setProfile);
  const [open, setOpen] = useState(false);
  const ease = easyWeek(events, profile, now);
  if (!ease || !eased) return null;
  const left = daysLeft(ease, now);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="press inline-flex items-center gap-1.5 rounded-full border border-cyan/40 bg-cyan/12 px-3 py-1.5 text-cyan"
        data-testid="fresh-chip"
      >
        <Icon name="sparkle" size={15} />
        {t("fs.chip", { count: left })}
      </button>
      <Sheet open={open} onClose={() => setOpen(false)} title={t("fs.sheet.title")}>
        <p className="text-muted">{ease.kind === "break" ? t("fs.sheet.break", { count: ease.days ?? 0 }) : t("fs.sheet.month")}</p>
        <p className="mt-3 text-muted">{t("fs.sheet.left", { count: left })}</p>
        <Button
          kind="ghost"
          className="mt-5 w-full"
          onClick={() => {
            haptic("toggle");
            setProfile({ freshStart: offChoice(ease) });
            setOpen(false);
          }}
        >
          {t("fs.sheet.off")}
        </Button>
      </Sheet>
    </>
  );
}
