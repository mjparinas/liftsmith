"use client";

// Connecting an AI assistant (#/assistant-consent/<id>; docs/decisions/ai-assistant.md). The assistant sent the
// browser here through our authorize step; the lifter, signed in, sees who's asking (its name, where its details come
// from and where Allow goes back to), what it will always read, four opt-ins that start off, and what it never gets.
// Allow or Don't allow sends the browser back to the assistant. Shown even before setup, because the browser an
// assistant opens has often never run the app: the lifter signs in right here.
import { useEffect, useState } from "react";

import { consentInfo, decide, type ConsentInfo } from "@/lib/assistant";
import { AuthError, useAccount } from "@/lib/auth";
import { t } from "@/lib/i18n";
import { haptic, oops } from "@/lib/juice";

import { AccountPanel } from "./Account";
import { go } from "./router";
import { Button, InlineSwitch, ProTag, ScreenHeader, Section, Skeleton } from "./ui";

type Opt = "body" | "recovery" | "injuries" | "food";
const OPTS: readonly Opt[] = ["body", "recovery", "injuries", "food"];

export function AssistantConsent({ id }: { id?: string }) {
  const account = useAccount((s) => s.account);
  const [info, setInfo] = useState<ConsentInfo | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [opt, setOpt] = useState<Record<Opt, boolean>>({ body: false, recovery: false, injuries: false, food: false });
  const [going, setGoing] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!account || !id) return;
    let live = true;
    consentInfo(id)
      .then((i) => {
        if (!live) return;
        setInfo(i);
        // Connected already: start from what it reads now.
        if (i.existing)
          setOpt({
            body: i.existing.includes("body"),
            recovery: i.existing.includes("recovery"),
            injuries: i.existing.includes("injuries"),
            food: i.existing.includes("food"),
          });
      })
      .catch((e: unknown) => live && setError(e instanceof AuthError && e.status === 404 ? "expired" : "failed"));
    return () => {
      live = false;
    };
  }, [account, id]);

  const answer = async (allow: boolean) => {
    if (!id || busy) return;
    setBusy(true);
    try {
      const r = await decide(id, allow, allow ? opt : {});
      haptic(allow ? "success" : "tick");
      setGoing(new URL(r.redirect).host);
      location.assign(r.redirect);
    } catch (e) {
      oops();
      setError(e instanceof AuthError && ["expired", "pro", "minor", "full", "off"].includes(e.message) ? e.message : "failed");
      setBusy(false);
    }
  };

  const title = info ? t("conn.ai.consent.title", { name: info.name }) : t("conn.ai.connectTitle");
  const header = <ScreenHeader title={title} kicker={t("conn.ai.title")} />;

  if (!account)
    return (
      <div className="pb-2">
        {header}
        <p className="mt-2 text-muted">{t("conn.ai.consent.signIn")}</p>
        <Section title={t("account.signIn")} icon="lock">
          <AccountPanel />
        </Section>
      </div>
    );

  const message = (key: string) => (
    <p role="alert" className="card mt-4 px-4 py-3 text-sm text-warn">
      {t(`conn.ai.consent.${key}` as "conn.ai.consent.expired")}
    </p>
  );

  if (going)
    return (
      <div className="pb-2">
        {header}
        <p role="status" className="mt-4 text-muted">
          {t("conn.ai.consent.going", { redirect: going })}
        </p>
      </div>
    );

  if (!id || error === "expired" || error === "off")
    return (
      <div className="pb-2">
        {header}
        {message(error === "off" ? "off" : "expired")}
      </div>
    );
  if (!info)
    return (
      <div className="pb-2">
        {header}
        {error ? message("failed") : <Skeleton className="mt-4 h-40" />}
      </div>
    );

  const blocked = info.minor ? "minor" : !info.pro ? "pro" : info.full ? "full" : error && error !== "failed" ? error : null;
  return (
    <div className="pb-2">
      {header}
      <p className="mt-2 text-muted">{t("conn.ai.consent.lead", { name: info.name })}</p>
      <p className="mt-2 text-sm text-muted">{t("conn.ai.consent.site", { site: info.site, redirect: info.redirect })}</p>
      {info.existing && <p className="mt-2 text-sm text-muted">{t("conn.ai.consent.update", { name: info.name })}</p>}
      <Section title={t("conn.ai.consent.always")} icon="check">
        <p className="card px-4 py-3 text-sm">{t("conn.ai.consent.alwaysList")}</p>
      </Section>
      {!blocked && (
        <Section title={t("conn.ai.consent.optional")} icon="lock">
          <div className="card space-y-1 px-4 py-2">
            {OPTS.map((o) => (
              <InlineSwitch
                key={o}
                label={t(`conn.ai.scope.${o}`)}
                hint={t(`conn.ai.scope.${o}.hint`)}
                on={opt[o]}
                onChange={(v) => setOpt({ ...opt, [o]: v })}
              />
            ))}
          </div>
        </Section>
      )}
      <p className="mt-4 text-sm text-muted">{t("conn.ai.consent.never")}</p>
      <p className="mt-2 text-sm text-muted">{t("conn.ai.consent.privacy")}</p>
      {blocked && message(blocked)}
      {error === "failed" && message("failed")}
      <div className="mt-6 space-y-3">
        {blocked === "pro" ? (
          <Button
            className="w-full"
            onClick={() => go("pro", "assistantLink")}
            label={t("pro.locked", { what: t("pro.ft.assistantLink") })}
          >
            {t("conn.ai.getPro")} <ProTag className="ml-1" />
          </Button>
        ) : (
          !blocked && (
            <Button className="w-full" disabled={busy} onClick={() => void answer(true)}>
              {t("conn.ai.consent.allow")}
            </Button>
          )
        )}
        <Button kind="ghost" className="w-full" disabled={busy} onClick={() => void answer(false)}>
          {t("conn.ai.consent.deny")}
        </Button>
      </div>
    </div>
  );
}
