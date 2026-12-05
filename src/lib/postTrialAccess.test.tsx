// @vitest-environment jsdom
// Hold firm after a trial or Pro ends (docs/decisions/money.md; docs/research/post-trial-access-audit.md):
// logging, history and export stay open when billing is live with no entitlement.
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { HistoryCalendar } from "@/components/app/History";
import { hasPro, setBillingLive } from "@/lib/billing";
import { defaultProfile } from "@/lib/defaults";
import { derive } from "@/lib/derive";
import { can, isPro } from "@/lib/entitlements";
import { backupJson, CSV_HEADER, setsCsv } from "@/lib/exportData";
import { LANGS, setLanguage, t } from "@/lib/i18n";
import { useApp } from "@/lib/store";
import type { SetEvent } from "@/lib/types";
import { makeWorkout } from "@/test/factories";

/** After the seeded history day, so the calendar opens on a past workout. */
const NOW = new Date(2026, 10, 20, 12).getTime();
const HIST = new Date(2026, 10, 18, 18).getTime();

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  localStorage.clear();
  setBillingLive(false);
  setLanguage("en");
});

beforeEach(async () => {
  localStorage.clear();
  setBillingLive(false);
  await useApp.getState().reset();
  // Billing live, no store entitlement, no account Pro — same shape as after a lapsed trial.
  setBillingLive(true, null, [{ plan: "annual", price: "$39.99", perMonth: "$3.33", trialDays: 14 }]);
  const id = useApp.getState().addGym("commercial");
  const prior = makeWorkout("prior", HIST, [
    { exerciseId: "back-squat", weight: 100, reps: 5 },
    { exerciseId: "bench-press", weight: 70, reps: 5 },
  ]);
  useApp.setState({
    events: prior,
    stats: derive(prior, NOW),
    profile: {
      ...defaultProfile(NOW),
      onboarded: true,
      bodyweight: 80,
      activeGymId: id,
      unit: "kg",
      training: { warmups: false },
    },
    ready: true,
  });
});

describe("post-trial free access", () => {
  it("is not Pro, and Pro features stay gated", () => {
    expect(hasPro()).toBe(false);
    expect(isPro()).toBe(false);
    expect(can("adaptive")).toBe(false);
    expect(can("advancedStats")).toBe(false);
  });

  it("still starts a workout and logs a set", () => {
    useApp.getState().saveRoutine({
      id: "rt-free",
      name: "Free day",
      items: [{ exerciseId: "back-squat", sets: 3 }],
      createdAt: NOW,
      updatedAt: NOW,
    });
    useApp.getState().pickRoutine("rt-free");
    useApp.getState().replan();
    useApp.getState().start();
    const a = useApp.getState().active!;
    expect(a.plan.items[0]?.exerciseId).toBe("back-squat");
    useApp.setState({
      active: { ...a, warm: a.plan.items[0]?.warmup?.length ?? 0, weight: 100, reps: 5 },
    });
    useApp.getState().logSet(NOW);
    const logged = useApp.getState().events.filter((e): e is SetEvent => e.type === "set" && e.sessionId === a.sessionId);
    expect(logged).toHaveLength(1);
    expect(logged[0]).toMatchObject({ exerciseId: "back-squat", weight: 100, reps: 5 });
  });

  it("still exports CSV and a JSON backup of the whole history", () => {
    const { profile, gyms, events } = useApp.getState();
    const csv = setsCsv(events, profile.unit);
    expect(csv.split("\n")[0]).toBe(CSV_HEADER.join(","));
    expect(csv).toContain("Back squat");
    expect(csv).toContain("Barbell bench press");
    const bak = JSON.parse(backupJson(profile, gyms, events, NOW));
    expect(bak.events).toHaveLength(events.length);
    expect(bak.events.some((e: { type: string }) => e.type === "set")).toBe(true);
  });

  it("still opens the history calendar on past workouts", () => {
    vi.useFakeTimers({ now: NOW, toFake: ["Date"] });
    render(<HistoryCalendar />);
    expect(screen.getByTestId("history-calendar")).toBeInTheDocument();
    const card = screen.getByRole("article");
    expect(within(card).getByText("Back squat", { exact: false })).toBeInTheDocument();
    expect(within(card).getByText("100 kg × 5 reps")).toBeInTheDocument();
  });

  it("names history and export on the paywall free-always line in every language", () => {
    const bits: Record<(typeof LANGS)[number], RegExp> = {
      en: /history with no limit.*CSV export.*backup file/i,
      es: /historial completo sin límite.*exportación CSV.*archivo de copia/i,
      fr: /historique complet sans limite.*export CSV.*fichier de sauvegarde/i,
      de: /vollständige Historie ohne Limit.*CSV-Export.*Sicherungsdatei/i,
      it: /cronologia completa senza limiti.*esportazione CSV.*file di backup/i,
      ja: /制限のない履歴すべて.*CSV書き出し.*バックアップファイル/,
      pt: /histórico completo sem limite.*exportação CSV.*arquivo de backup/i,
      ko: /제한 없는 전체 기록.*CSV 보내기.*백업 파일/,
      tr: /sınırsız tam geçmişin.*CSV dışa aktarma.*yedek dosya/i,
      pl: /pełna historia bez limitu.*eksport CSV.*plik kopii zapasowej/i,
    };
    for (const lang of LANGS) {
      setLanguage(lang);
      expect(t("pro.free"), lang).toMatch(bits[lang]);
    }
  });
});
