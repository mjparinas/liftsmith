// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ContactForm } from "@/components/site/ContactForm";
import { CONTACT_NEXT, CONTACT_TOPICS, HELP_CONTACT_TOPIC } from "@/lib/contact";
import { HELP } from "@/lib/faqs";

import HelpTopic from "./help/[topic]/page";

const ok = () => vi.fn(async () => new Response(JSON.stringify({ ok: true }), { status: 200 })) as unknown as typeof fetch;
const topic = () => (screen.getByLabelText("What it's about") as HTMLSelectElement).value;

describe("contact topics", () => {
  afterEach(() => {
    cleanup();
    window.history.replaceState(null, "", "/");
  });

  it("picks the topic a link asked for, and ignores one it doesn't know", () => {
    window.history.replaceState(null, "", "/contact/?topic=billing");
    render(<ContactForm />);
    expect(topic()).toBe("billing");
    cleanup();
    window.history.replaceState(null, "", "/contact/?topic=spam");
    render(<ContactForm />);
    expect(topic()).toBe("");
  });

  it("lets the sender change a linked topic", () => {
    window.history.replaceState(null, "", "/contact/?topic=billing");
    render(<ContactForm />);
    fireEvent.change(screen.getByLabelText("What it's about"), { target: { value: "idea" } });
    expect(topic()).toBe("idea");
  });

  it("suggests a next step for the topic once sent", async () => {
    window.history.replaceState(null, "", "/contact/?topic=problem");
    render(<ContactForm fetcher={ok()} />);
    fireEvent.change(screen.getByLabelText("Your email"), { target: { value: "lifter@example.com" } });
    fireEvent.change(screen.getByLabelText("Message"), { target: { value: "It froze" } });
    fireEvent.click(screen.getByRole("button", { name: "Send message" }));
    await waitFor(() => expect(screen.getByRole("link", { name: "status page" })).toHaveAttribute("href", "/status/"));
  });

  it("points every help page's Still stuck? at a real topic, once", async () => {
    const ids = new Set(CONTACT_TOPICS.map((t) => t.id));
    for (const k of Object.keys(CONTACT_NEXT)) expect(ids.has(k), k).toBe(true);
    for (const t of HELP) {
      const want = HELP_CONTACT_TOPIC[t.id];
      expect(want && ids.has(want), t.id).toBe(true);
      render(await HelpTopic({ params: Promise.resolve({ topic: t.id }) }));
      const links = [...document.querySelectorAll("main a")].filter((a) => a.getAttribute("href")?.startsWith("/contact"));
      expect(links, t.id).toHaveLength(1);
      expect(links[0]!.getAttribute("href")).toBe(`/contact?topic=${want}`);
      cleanup();
    }
  });
});
