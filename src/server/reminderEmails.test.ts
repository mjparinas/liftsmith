import { describe, expect, it } from "vitest";

import { C, codeMail, confirmMail, L, LIGHT_SHEET, messageMail, page, plainMail, proComebackMail, welcomeMail } from "./reminderEmails";

const footer = { unsubscribeUrl: "https://example.com/u", postalAddress: "1 Main St" };

describe("reminder emails in the lifter's language", () => {
  it("English by default, with the unsubscribe link in the footer", () => {
    const m = welcomeMail(footer);
    expect(m.subject).toBe("Welcome to Liftsmith");
    expect(m.text).toContain("Unsubscribe from all Liftsmith emails: https://example.com/u");
    expect(m.html).toContain(
      '<a href="https://example.com/u" class="e-faint" style="color:#808c9d">Unsubscribe from all Liftsmith emails</a>',
    );
  });

  it("a paid-Pro comeback email names COMEBACK and signs off from the team", () => {
    const m = proComebackMail({ title: "We're sorry to see you go", body: "Your paid Pro subscription has ended." }, footer, "en");
    expect(m.text).toContain("COMEBACK");
    expect(m.text).toContain("The Liftsmith team");
    expect(m.text).toContain("See Pro");
  });

  it("Spanish and French for every part of the email", () => {
    expect(confirmMail("https://example.com/c", "es").subject).toBe("Confirma tus correos de Liftsmith");
    const fr = messageMail({ title: "T", body: "B", kind: "pro" }, footer, "fr");
    expect(fr.text).toContain("Voir Pro : ");
    expect(fr.text).toContain("Se désabonner de tous les e-mails Liftsmith : https://example.com/u");
    expect(fr.html).toContain(">Se désabonner de tous les e-mails Liftsmith</a>");
    expect(fr.text).toContain("essai et les offres Pro");
  });
});

describe("the branded layout", () => {
  const streak = { title: "Keep your streak", body: "3 workouts left this week to keep your 1-week streak.", kind: "streak" };

  it("a streak warning shows the flame, the weeks and this week's dots, in tables Gmail can't strip", () => {
    const m = messageMail({ ...streak, streak: { weeks: 1, done: 1, goal: 4 } }, footer, "en");
    expect(m.html).toContain("/email/icons/streak.png");
    expect(m.html).toContain("week streak");
    expect(m.html).toContain("1 of 4 workouts done this week");
    expect(m.html.match(/&#10003;<\/td>/g)).toHaveLength(1);
    expect(m.html.match(/dashed/g)).toHaveLength(3);
    expect(m.html).toContain('<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#080b10"');
    // The number and its word stay together.
    expect(m.html).toContain("1‑week streak");
    expect(m.text).toContain("week streak: 1");
    expect(m.text).toContain("1-week streak");
  });

  it("other kinds get their icon tile and no streak card", () => {
    const m = messageMail({ title: "New best", body: "B", kind: "records" }, footer, "en");
    expect(m.html).toContain("/email/icons/trophy.png");
    expect(m.html).not.toContain("streak.png");
    expect(m.html).not.toContain("week streak");
  });

  it("the streak card's words come in every language", () => {
    const de = messageMail({ ...streak, streak: { weeks: 6, done: 3, goal: 5 } }, footer, "de");
    expect(de.html).toContain("Wochen-Serie");
    expect(de.html).toContain("3 von 5 Workouts diese Woche geschafft");
  });
});

describe("codes, staff email and replies in the same layout", () => {
  it("a code email shows the code big, keeps it in the text and has no unsubscribe", () => {
    const m = codeMail({
      subject: "123456 is your code",
      title: "Your sign-in code",
      intro: "Type it.",
      code: "123456",
      note: "10 minutes.",
      ignore: "Ignore it.",
    });
    expect(m.subject).toBe("123456 is your code");
    expect(m.text).toContain("123456");
    expect(m.html).toContain(">123456</td>");
    expect(m.html).toContain('bgcolor="#080b10"');
    expect(m.html).not.toContain("Unsubscribe");
  });

  it("staff email links addresses, lists bullets and keeps its text as written", () => {
    const m = plainMail({
      subject: "Alert: x",
      lines: ["See https://example.com/a?b=1&c=2.", "", "- one", "- two"],
      cta: { label: "Open", url: "https://example.com/admin/" },
      why: "Why.",
    });
    expect(m.html).toContain('<a href="https://example.com/a?b=1&amp;c=2"');
    expect(m.html.match(/&#10003;<\/td>/g)).toHaveLength(2);
    expect(m.text).toBe(
      "See https://example.com/a?b=1&c=2.\n\n- one\n- two\n\nOpen: https://example.com/admin/\n\n--\nWhy.\nLiftsmith · www.getliftsmith.com",
    );
  });
});

describe("the light variant, for mail apps that honour prefers-color-scheme", () => {
  /** WCAG relative luminance contrast between two hex colours. */
  const contrast = (a: string, b: string) => {
    const lum = (hex: string) => {
      const [r, g, bl] = [1, 3, 5].map((i) => {
        const v = parseInt(hex.slice(i, i + 2), 16) / 255;
        return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * r! + 0.7152 * g! + 0.0722 * bl!;
    };
    const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
    return (hi! + 0.05) / (lo! + 0.05);
  };

  it("says it has both looks, and keeps the dark one inline for every other mail app", () => {
    const m = welcomeMail(footer);
    expect(m.html).toContain('<meta name="color-scheme" content="dark light">');
    expect(m.html).toContain('<meta name="supported-color-schemes" content="dark light">');
    // Gmail has no prefers-color-scheme, so what it draws is still the dark email with colours it can't flip.
    expect(m.html).toContain(`bgcolor="${C.bg}"`);
    expect(m.html).toContain(`background-image:linear-gradient(${C.bg},${C.bg})`);
    expect(m.html).toContain(`color:${C.ink}`);
  });

  it("is a style block of its own, every rule !important, and only inside the light media query", () => {
    const m = welcomeMail(footer);
    expect(m.html.match(/<style>/g)).toHaveLength(2);
    expect(LIGHT_SHEET.startsWith("<style>@media (prefers-color-scheme:light){")).toBe(true);
    expect(LIGHT_SHEET.endsWith("}}</style>")).toBe(true);
    const rules = LIGHT_SHEET.slice(LIGHT_SHEET.indexOf("{") + 1, -"}</style>".length);
    for (const decl of rules.match(/[a-z-]+:[^;{}]+/g) ?? []) expect(decl, decl).toMatch(/!important$/);
    // Light colours never leak into the inline styles.
    expect(m.html.replace(LIGHT_SHEET, "")).not.toContain(L.card);
  });

  it("every class the sheet styles is on an element of some email, and the other way round", () => {
    const html = [
      messageMail({ title: "T", body: "B https://example.com/x", kind: "streak", streak: { weeks: 2, done: 1, goal: 3 } }, footer, "en")
        .html,
      codeMail({ subject: "S", title: "T", intro: "I", code: "123456", note: "N", ignore: "G" }).html,
      plainMail({ subject: "S", lines: ["See https://example.com/a", "- one"], why: "W", cta: { label: "Go", url: "https://example.com" } })
        .html,
      page("T", "B", { action: "/x", fields: {}, button: "Go" }),
    ].join("");
    const styled = new Set([...LIGHT_SHEET.matchAll(/\.(e-[a-z-]+)\{/g)].map((m) => m[1]!));
    const used = new Set(
      [...html.replace(LIGHT_SHEET, "").matchAll(/class="([^"]+)"/g)].flatMap((m) => m[1]!.split(" ")).filter((c) => c.startsWith("e-")),
    );
    // The weekly tips' kicker, points, Did you know and screenshot aren't in the emails above.
    for (const c of used) expect(styled, c).toContain(c);
    for (const c of styled) if (!["e-violet", "e-cyan", "e-cyan-edge", "e-soft", "e-shot"].includes(c)) expect(used, c).toContain(c);
  });

  it("light text passes WCAG AA on the light surfaces", () => {
    for (const ink of [L.ink, L.soft, L.muted, L.faint, L.blue, L.violet, L.cyan, L.mint]) {
      expect(contrast(ink, L.card), ink).toBeGreaterThanOrEqual(4.5);
      expect(contrast(ink, L.bg), ink).toBeGreaterThanOrEqual(4.5);
      expect(contrast(ink, L.raised), ink).toBeGreaterThanOrEqual(4.5);
    }
    expect(contrast(L.ember, L.emberTint)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(L.soft, L.emberTint)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(L.btnInk, L.gradA)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(L.btnInk, L.gradC)).toBeGreaterThanOrEqual(4.5);
  });

  it("the page after an email link follows the reader's setting too", () => {
    const html = page("Unsubscribed", "Done.");
    expect(html).toContain('content="dark light"');
    expect(html).toContain(LIGHT_SHEET);
    expect(html).toContain('<body class="e-bg e-ink"');
  });
});
