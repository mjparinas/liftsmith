"use client";

// Settings › Liftsmith coach (#/settings/coach, docs/decisions/liftsmith-coach.md): open the chat, what happens when it
// suggests a change (Ask me, Apply with Undo, Never: `profile.coachConfirm`), what it can read beyond the training
// (`profile.coachShare`, each off by default), this month's credits and the Coach AI Pass, and clearing the chat.
import { useEffect } from "react";

import { useAccount } from "@/lib/auth";
import { clearChat, coachAvailable, PASS_PRICES, refreshCoachStatus, setCoachConfirm, setCoachShare, useCoachChat } from "@/lib/coachAi";
import { CONFIRM_MODES, confirmMode } from "@/lib/coachAiRules";
import { num, t } from "@/lib/i18n";
import { useSettingJump } from "@/lib/settingsJump";
import { useApp } from "@/lib/store";
import { toast } from "@/lib/toast";

import { openCoach } from "./CoachAiBubble";
import { go } from "./router";
import { Button, Chip, InlineSwitch, ScreenHeader, Section } from "./ui";

const usd = (n: number) => num(n, { style: "currency", currency: "USD" });

export function CoachAiSettingsPage() {
  useSettingJump();
  const signedIn = useAccount((s) => !!s.account);
  const profile = useApp((s) => s.profile);
  const status = useCoachChat((s) => s.status);
  const on = coachAvailable(profile, signedIn);
  useEffect(() => {
    if (on) void refreshCoachStatus();
  }, [on]);
  const confirm = confirmMode(profile.coachConfirm);
  const share = profile.coachShare ?? {};
  const c = status?.credits;
  return (
    <div className="pb-24">
      <ScreenHeader back={{ label: t("settings.back"), onClick: () => go("settings") }} title={t("lsc.name")} />
      <p className="mt-2 text-sm text-muted">{t("lsc.set.about")}</p>
      {!signedIn ? (
        <section className="card mt-4 p-4">
          <p className="text-sm">{t("lsc.set.signIn")}</p>
          <Button className="mt-3 w-full" onClick={() => go("account")}>
            {t("account.row")}
          </Button>
        </section>
      ) : !on ? (
        <p className="card mt-4 p-4 text-sm">{t("lsc.err.minor")}</p>
      ) : (
        <>
          <Button className="mt-4 w-full" icon="sparkle" onClick={openCoach}>
            {t("lsc.open")}
          </Button>
          <Section title={t("lsc.set.credits")}>
            <div className="card space-y-2 p-4 text-sm">
              {c && (
                <p className="tabular-nums">
                  {c.unlimited
                    ? t("lsc.credits.unlimited")
                    : c.blocked
                      ? t(`lsc.block.${c.blocked}`)
                      : c.source === "taste"
                        ? t("lsc.credits.taste", { count: c.left })
                        : t("lsc.credits.month", { count: c.left })}
                </p>
              )}
              {status && !status.pro && !c?.unlimited && (
                <Button kind="ghost" className="w-full" onClick={() => go("pro", "liftsmithCoach")}>
                  {t("lsc.getPro")}
                </Button>
              )}
              {status?.pass ? (
                <p className="text-muted">{t("lsc.pass.have")}</p>
              ) : (
                status?.pro &&
                !c?.unlimited && (
                  <div>
                    <p className="font-semibold">{t("lsc.pass.title")}</p>
                    <p className="text-muted">{t("lsc.pass.body")}</p>
                    <p className="text-muted">
                      {t("lsc.pass.prices", { monthly: usd(PASS_PRICES.monthly), annual: usd(PASS_PRICES.annual) })}
                    </p>
                  </div>
                )
              )}
            </div>
          </Section>
          <Section title={t("lsc.set.confirm")}>
            <div className="flex flex-wrap gap-2" role="group" aria-label={t("lsc.set.confirm")}>
              {CONFIRM_MODES.map((m) => (
                <Chip key={m} active={confirm === m} onClick={() => setCoachConfirm(m)}>
                  {t(`lsc.set.${m}`)}
                </Chip>
              ))}
            </div>
            <p className="mt-2 text-sm text-muted">{t(`lsc.set.${confirm}Help`)}</p>
          </Section>
          <Section title={t("lsc.set.share")}>
            <p className="text-sm text-muted">{t("lsc.set.shareHelp")}</p>
            <div className="mt-2 space-y-1">
              {(["body", "recovery", "injuries", "food"] as const).map((k) => (
                <InlineSwitch key={k} label={t(`lsc.set.${k}`)} on={share[k] === true} onChange={(v) => setCoachShare(k, v)} />
              ))}
            </div>
            <p className="mt-2 text-sm text-muted">{t("lsc.set.never")}</p>
          </Section>
          <Button
            kind="quiet"
            className="mt-6 w-full"
            onClick={() => {
              void clearChat().then(() => toast(t("lsc.set.cleared")));
            }}
          >
            {t("lsc.set.clear")}
          </Button>
        </>
      )}
    </div>
  );
}
