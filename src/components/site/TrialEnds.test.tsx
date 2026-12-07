// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { SITE_LANGS } from "@/lib/siteLang";
import { siteText } from "@/locales/site";

import { TrialEnds } from "./TrialEnds";

describe("trial end date", () => {
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it("says the day a trial started today ends, in the page's language", () => {
    vi.useFakeTimers({ now: new Date(2026, 11, 6, 12), toFake: ["Date"] });
    render(<TrialEnds lang="en" days={14} words={siteText("en").pricing.trialEnds} />);
    expect(screen.getByText("Start today, free until 20 December")).toBeTruthy();
    cleanup();
    render(<TrialEnds lang="fr" days={14} words={siteText("fr").pricing.trialEnds} />);
    expect(screen.getByText(/20 décembre/)).toBeTruthy();
  });

  it("has the line in every site language", () => {
    for (const lang of SITE_LANGS) expect(siteText(lang).pricing.trialEnds, lang).toContain("{date}");
  });
});
