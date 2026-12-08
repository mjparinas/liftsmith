"use client";

// Forged year story: training-log flipbook (#/forged/YYYY). docs/decisions/forged.md
import { useMemo, useState } from "react";

import { BRAND } from "@/lib/brand";
import { forged, forgedYear, forgedYearLabel, type Forged } from "@/lib/forged";
import { createForgedLink, forgedLinkError } from "@/lib/forgedLinks";
import { toPublicPayload } from "@/lib/forgedPublic";
import { storyFromForged } from "@/lib/forgedStory";
import { num, t } from "@/lib/i18n";
import { withInvite } from "@/lib/inviteLink";
import { oops } from "@/lib/juice";
import { fmtTonnage } from "@/lib/moments";
import type { Shareable } from "@/lib/shareCards";
import { copyText } from "@/lib/shareLinks";
import { useApp } from "@/lib/store";
import { toast } from "@/lib/toast";
import { useNow } from "@/lib/useNow";
import { yearChallenge } from "@/lib/yearChallenge";

import { ForgedBook } from "./ForgedBook";
import { useMyShape } from "./myShape";
import { go } from "./router";
import { loadPrefs, ShareSheet } from "./ShareSheet";
import { useShareInvite } from "./useShareInvite";

function parseYear(arg: string | undefined, now: number): number {
  const y = Number(arg);
  if (y > 2000 && y < 2100) return y;
  return forgedYear(now);
}

function shareItems(f: Forged, unit: "kg" | "lb"): Shareable[] {
  const kicker = t("forged.kicker");
  const year = forgedYearLabel(f.year);
  const base = { kicker, footer: BRAND.name, tiles: [] as [string, string][], lines: [] as string[] };
  return [
    {
      id: `forged-${f.year}-summary`,
      kind: "recap",
      label: t("forged.summary", { year }),
      figure: f.topExercise?.id,
      file: `liftsmith-forged-${f.year}`,
      card: (o) => ({
        kicker,
        headline: t("forged.summary", { year }),
        tiles: [
          [t("recap.card.workouts"), num(f.workouts)],
          ...(o.weights ? ([[t("recap.card.lifted"), fmtTonnage(f.volumeKg, unit)]] as [string, string][]) : []),
          [t("recap.card.prs"), num(f.prs.length)],
        ],
        lines: [t(`forged.persona.${f.persona}` as const), o.weights && f.likeA ? t("forged.liftedLike", { thing: f.likeA }) : null].filter(
          (x): x is string => !!x,
        ),
        footer: BRAND.name,
        name: o.name,
      }),
    },
    {
      id: `forged-${f.year}-workouts`,
      kind: "recap",
      label: t("recap.card.workouts"),
      figure: f.topExercise?.id,
      file: `liftsmith-forged-${f.year}-workouts`,
      card: (o) => ({
        ...base,
        headline: year,
        big: { value: num(f.workouts), label: t("forged.workouts") },
        lines: f.longestStreakWeeks > 1 ? [t("forged.streak", { n: f.longestStreakWeeks })] : [],
        name: o.name,
      }),
    },
    {
      id: `forged-${f.year}-lifted`,
      kind: "recap",
      label: t("recap.card.lifted"),
      figure: f.topExercise?.id,
      file: `liftsmith-forged-${f.year}-lifted`,
      card: (o) => ({
        ...base,
        headline: year,
        big: o.weights
          ? { value: fmtTonnage(f.volumeKg, unit), label: t("recap.card.lifted") }
          : { value: num(f.sets), label: t("recap.card.sets") },
        lines: o.weights && f.likeA ? [t("forged.liftedLike", { thing: f.likeA })] : [],
        name: o.name,
      }),
    },
  ];
}

export function ForgedScreen({ arg }: { arg?: string }) {
  const { events, profile, joinYearChallenge } = useApp();
  const now = useNow(60_000);
  const year = parseYear(arg, now);
  const f = useMemo(() => forged(events, year, now), [events, year, now]);
  const ch = useMemo(() => yearChallenge(events, now), [events, now]);
  const story = useMemo(() => storyFromForged(f, profile.unit), [f, profile.unit]);
  const [sharing, setSharing] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const shareInvite = useShareInvite();
  const shape = useMyShape();
  const items = shareItems(f, profile.unit);

  return (
    <>
      <ForgedBook
        mode="app"
        story={story}
        sex={profile.sex}
        shape={shape}
        onBack={() => go("today")}
        challenge={ch}
        publishing={publishing}
        onShare={() => setSharing(true)}
        onPublish={() => {
          void (async () => {
            setPublishing(true);
            try {
              const prefs = loadPrefs();
              const displayName = profile.name.trim().slice(0, 40);
              const payload = toPublicPayload(f, {
                weights: prefs.weights,
                name: prefs.name && displayName ? displayName : null,
                unit: profile.unit,
              });
              const link = await createForgedLink(payload);
              const url = withInvite(link.url, await shareInvite.get());
              if (await copyText(url)) toast(t("forged.published"));
              else toast(url);
            } catch (e) {
              oops();
              toast(forgedLinkError(e));
            } finally {
              setPublishing(false);
            }
          })();
        }}
        onJoinChallenge={joinYearChallenge}
      />
      <ShareSheet open={sharing} onClose={() => setSharing(false)} items={items} />
    </>
  );
}
