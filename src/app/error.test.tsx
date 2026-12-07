// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { SITE_LANGS } from "@/lib/siteLang";
import { SITE_ERROR } from "@/locales/site/siteError";

import SiteErrorPage from "./error";

afterEach(cleanup);

describe("the website's error page", () => {
  it("says what happened, retries the page and points to the status page", () => {
    const reset = vi.fn();
    render(<SiteErrorPage error={new Error("boom")} reset={reset} />);
    expect(screen.getByRole("alert").textContent).toContain(SITE_ERROR.en.title);
    fireEvent.click(screen.getByRole("button", { name: SITE_ERROR.en.retry }));
    expect(reset).toHaveBeenCalledOnce();
    expect(screen.getByRole("link", { name: SITE_ERROR.en.status }).getAttribute("href")).toBe("/status/");
  });

  it("prefers Next's retry, which fetches the page again, over a plain reset", () => {
    const reset = vi.fn();
    const retry = vi.fn();
    render(<SiteErrorPage error={new Error("boom")} reset={reset} unstable_retry={retry} />);
    fireEvent.click(screen.getByRole("button", { name: SITE_ERROR.en.retry }));
    expect(retry).toHaveBeenCalledOnce();
    expect(reset).not.toHaveBeenCalled();
  });

  it("has every line in every site language", () => {
    for (const lang of SITE_LANGS) for (const [k, v] of Object.entries(SITE_ERROR[lang])) expect(v.trim(), `${lang}.${k}`).toBeTruthy();
  });
});
