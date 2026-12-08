import { beforeEach, describe, expect, it } from "vitest";

import { forged } from "@/lib/forged";
import { parsePublicPayload, toPublicPayload } from "@/lib/forgedPublic";
import { makeSet } from "@/test/factories";

import { deleteAccount } from "./accounts";
import { query, resetDb } from "./db";
import {
  createForgedLink,
  deleteForgedLink,
  forgedPageMeta,
  forgedPageRedirect,
  forgedUrl,
  getForgedLink,
  LIMITS,
  parseCreateRequest,
} from "./forgedLinks";

const NOW = 1_800_000_000_000;

function samplePayload() {
  const evs = [];
  for (let i = 0; i < 6; i++) {
    const t = new Date(2026, 0, 3 + i * 7, 18, 0).getTime();
    evs.push(...[0, 1, 2].map((j) => makeSet({ at: t + j * 150_000, sessionId: `w${i}`, exerciseId: "bench-press", weight: 60, reps: 8 })));
  }
  const f = forged(evs, 2026, new Date("2026-11-15T12:00").getTime());
  return toPublicPayload(f, { weights: true, name: "Alex" });
}

beforeEach(async () => {
  await resetDb();
});

describe("forged public payload", () => {
  it("strips exercise ids and keeps counts", () => {
    const payload = samplePayload();
    expect(payload.workouts).toBe(6);
    expect(payload.prs).toBeGreaterThanOrEqual(0);
    expect(payload.improved.every((r) => !("exerciseId" in r))).toBe(true);
    expect(payload.showWeights).toBe(true);
    expect(payload.volumeKg).toBeGreaterThan(0);
    expect(payload.unit).toBe("kg");
    expect(JSON.stringify(payload).length).toBeLessThanOrEqual(LIMITS.payload);
  });

  it("parse refuses bad shapes and trims text", () => {
    const good = parsePublicPayload(samplePayload());
    expect("error" in good).toBe(false);
    expect(parsePublicPayload(null)).toHaveProperty("error");
    expect(parsePublicPayload({ year: 2026, workoutsByMonth: [1, 2] })).toHaveProperty("error");
    const trimmed = parsePublicPayload({
      ...samplePayload(),
      name: "x".repeat(200),
      improved: [{ name: "Squat", pct: 12 }],
    }) as Exclude<ReturnType<typeof parsePublicPayload>, { error: string }>;
    expect(trimmed.name).toHaveLength(40);
  });

  it("hides volume when weights are off", () => {
    const evs = [];
    for (let i = 0; i < 6; i++) {
      const t = new Date(2026, 0, 3 + i * 7, 18, 0).getTime();
      evs.push(makeSet({ at: t, sessionId: `w${i}`, exerciseId: "bench-press", weight: 60, reps: 8 }));
    }
    const f = forged(evs, 2026, new Date("2026-11-15T12:00").getTime());
    const payload = toPublicPayload(f, { weights: false, name: null });
    expect(payload.volumeKg).toBeUndefined();
    expect(payload.showWeights).toBe(false);
    expect(payload.likeA).toBeNull();
  });
});

describe("forged links", () => {
  it("stores and deletes a link for its owner", async () => {
    const payload = samplePayload();
    const parsed = parseCreateRequest({ lang: "en", payload });
    expect("error" in parsed).toBe(false);
    if ("error" in parsed) return;
    const made = await createForgedLink("acct-1", parsed, NOW, "abcdefghij");
    expect(made).toMatchObject({ id: "abcdefghij", year: 2026 });
    expect(forgedUrl("abcdefghij")).toContain("/forged/abcdefghij/");
    const row = await getForgedLink("abcdefghij");
    expect(row?.payload.workouts).toBe(6);
    expect(await deleteForgedLink("acct-2", "abcdefghij")).toBe(false);
    expect(await deleteForgedLink("acct-1", "abcdefghij")).toBe(true);
    expect(await getForgedLink("abcdefghij")).toBeNull();
  });

  it("caps links per day and per account", async () => {
    const payload = samplePayload();
    const parsed = parseCreateRequest({ lang: "en", payload });
    if ("error" in parsed) throw new Error("bad payload");
    for (let i = 0; i < LIMITS.perDay; i++) {
      expect(await createForgedLink("a", parsed, NOW + i)).not.toBe("slow");
    }
    expect(await createForgedLink("a", parsed, NOW)).toBe("slow");
    for (let i = 0; i < LIMITS.perAccount; i++) {
      await createForgedLink("b", parsed, NOW + i * 86_400_000);
    }
    expect(await createForgedLink("b", parsed, NOW + 200 * 86_400_000)).toBe("full");
  });

  it("goes when the account is deleted", async () => {
    const payload = samplePayload();
    const parsed = parseCreateRequest({ lang: "en", payload });
    if ("error" in parsed) throw new Error("bad payload");
    await createForgedLink("acct-1", parsed, NOW, "abcdefghij");
    await deleteAccount("acct-1", async () => null);
    expect(await query("SELECT id FROM forged_links")).toEqual([]);
  });
});

describe("forged public page", () => {
  it("names the story for the interactive page and keeps the old address working", async () => {
    const payload = samplePayload();
    const parsed = parseCreateRequest({ lang: "en", payload });
    if ("error" in parsed) throw new Error("bad payload");
    await createForgedLink("acct-1", parsed, NOW, "abcdefghij");
    const meta = forgedPageMeta(await getForgedLink("abcdefghij"));
    expect(meta.title).toContain("Forged");
    expect(meta.description.length).toBeGreaterThan(0);
    expect(meta.url).toContain("/forged/abcdefghij/");
    expect(LIMITS.payload).toBeGreaterThanOrEqual(32_768);
    expect(forgedPageRedirect("https://www.getliftsmith.com/api/forged/page/?id=abcdefghij&invite=ABCDEFGH")).toBe(
      "/forged/abcdefghij/?invite=ABCDEFGH",
    );
    expect(forgedPageRedirect("https://www.getliftsmith.com/forged/abcdefghij/")).toBe("/forged/abcdefghij/");
    expect(forgedPageRedirect("https://www.getliftsmith.com/api/forged/page/?id=nope")).toBeNull();
  });

  it("says a deleted link is gone", () => {
    expect(forgedPageMeta(null).title).toContain("This link was removed");
  });
});
