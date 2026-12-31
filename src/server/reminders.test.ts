import { describe, expect, it } from "vitest";

import { addDays, atTime, parts, zoned } from "@/lib/messages";

import {
  capped,
  checkBody,
  confirm,
  freshest,
  memoryStore,
  reminderEnv,
  remove,
  runDaily,
  schedule,
  sha256,
  subscribe,
  unsubscribe,
  unsubToken,
  type Env,
  type Mailer,
  type Outgoing,
} from "./reminders";

const TZ = "America/Toronto";
const MON = zoned(2026, 11, 9, 0, 0, TZ);
const env: Env = { siteUrl: "https://www.getliftsmith.com", secret: "s3cret", postalAddress: "123 Example St, Toronto ON M5V 0A1, Canada" };
const ID = "a".repeat(32);
const TOKEN = "b".repeat(64);

function fakeMail() {
  const sent: Outgoing[] = [];
  const cancelled: string[] = [];
  let n = 0;
  const mail: Mailer = {
    async send(m) {
      sent.push(m);
      return { id: `re_${++n}` };
    },
    async cancel(id) {
      cancelled.push(id);
      return true;
    },
  };
  return { mail, sent, cancelled };
}

function body(p: Record<string, unknown> = {}) {
  return {
    id: ID,
    token: TOKEN,
    email: "Lifter@Example.com",
    kinds: {},
    consentAt: MON,
    resubscribe: false,
    tz: TZ,
    days: [1, 3, 5],
    time: "18:00",
    daysPerWeek: 3,
    startedAt: addDays(MON, -30, TZ),
    lastWorkoutAt: atTime(addDays(MON, -3, TZ), "18:00", TZ),
    firstWorkoutAt: addDays(MON, -20, TZ),
    weekDays: 0,
    weekStart: MON,
    streakWeeks: 2,
    pro: { state: "pro" },
    ...p,
  };
}

const ok = (b: unknown) => {
  const c = checkBody(b);
  if (!c.ok) throw new Error(c.error);
  return c.body;
};

const confirmToken = (m: Outgoing) => /t=([0-9a-f]{64})/.exec(m.text)![1];

async function confirmed(now = MON - 3600_000) {
  const store = memoryStore();
  const f = fakeMail();
  await subscribe(ok(body()), store, f.mail, env, now);
  await confirm(ID, confirmToken(f.sent[0]), store, f.mail, env, now);
  return { store, ...f };
}

describe("capped confirmations", () => {
  it("sends nothing but still answers pending, and drops the old address's link", async () => {
    const { mail, sent } = fakeMail();
    const store = memoryStore();
    await subscribe(ok(body()), store, mail, env, MON);
    const r = await subscribe(ok(body({ email: "other@example.com" })), store, mail, env, MON, null, async () => false);
    expect(r.body.status).toBe("pending");
    expect(sent).toHaveLength(1);
    expect((await store.get(ID))?.confirmHash).toBeNull();
  });
});

describe("checking the subscription", () => {
  it("accepts what the app sends and normalises the address", () => {
    const b = ok(body());
    expect(b.email).toBe("lifter@example.com");
    expect(b.plan).toMatchObject({ tz: TZ, days: [1, 3, 5], streakWeeks: 2 });
    expect(ok(body({ firstDay: 0 })).plan.firstDay).toBe(0);
    expect(ok(body({ firstDay: 1 })).plan.firstDay).toBe(1);
    expect(ok(body()).plan).not.toHaveProperty("firstDay");
    expect(b.plan).not.toHaveProperty("kinds");
    expect(b.plan).not.toHaveProperty("earnBack");
    // Earn the week back: kept only when it's exactly true.
    expect(ok(body({ earnBack: true })).plan).toMatchObject({ earnBack: true });
    expect(ok(body({ earnBack: "yes" })).plan).not.toHaveProperty("earnBack");
  });

  it.each([
    ["id", { id: "nope" }],
    ["token", { token: "x" }],
    ["email", { email: "not an email" }],
    ["kinds", { kinds: { spam: true } }],
    ["tz", { tz: "Mars/Olympus" }],
    ["days", { days: [1, 1] }],
    ["time", { time: "25:00" }],
    ["daysPerWeek", { daysPerWeek: 9 }],
    ["pro", { pro: { state: "gold" } }],
    ["lastWorkoutAt", { lastWorkoutAt: -5 }],
  ])("rejects a bad %s", (_, p) => {
    expect(checkBody(body(p)).ok).toBe(false);
  });

  it("needs every setting before it sends anything", () => {
    expect(reminderEnv({ RESEND_API_KEY: "k", REMINDER_SECRET: "s", MAIL_FROM: "a@b.c" })).toEqual({ missing: ["MAIL_POSTAL_ADDRESS"] });
    expect(
      reminderEnv({
        RESEND_API_KEY: "k",
        REMINDER_SECRET: "s",
        MAIL_FROM: "a@b.c",
        MAIL_POSTAL_ADDRESS: "x",
        NEXT_PUBLIC_SITE_URL: "https://x.app/",
      }),
    ).toMatchObject({ env: { siteUrl: "https://x.app" } });
  });
});

describe("double opt-in", () => {
  it("writes the emails in the language the phone sent, and English for a missing or unknown one", async () => {
    expect(ok(body({ lang: "xx" })).plan.lang).toBeUndefined();
    expect(ok(body()).plan.lang).toBeUndefined();
    const store = memoryStore();
    const { mail, sent } = fakeMail();
    await subscribe(ok(body({ lang: "es" })), store, mail, env, MON);
    expect(store.subs.get(ID)!.plan.lang).toBe("es");
    expect(sent[0].subject).toBe("Confirma tus correos de Liftsmith");
  });

  it("sends only a confirmation until the link's button is pressed, then a welcome", async () => {
    const store = memoryStore();
    const { mail, sent } = fakeMail();
    const r = await subscribe(ok(body()), store, mail, env, MON);
    expect(r.body.status).toBe("pending");
    expect(sent).toHaveLength(1);
    expect(sent[0].subject).toBe("Confirm your Liftsmith emails");
    expect(sent[0].text).not.toMatch(/Unsubscribe/); // not yet a subscriber
    // Stored hashed, never the raw secrets.
    const row = store.subs.get(ID)!;
    expect(row.tokenHash).toBe(sha256(TOKEN));
    expect(JSON.stringify(row)).not.toContain(TOKEN);
    expect(JSON.stringify(row)).not.toContain(confirmToken(sent[0]));
    expect(row.accountId).toBeNull();

    expect(await confirm(ID, "f".repeat(64), store, mail, env, MON)).toBe("invalid");
    expect(await confirm(ID, confirmToken(sent[0]), store, mail, env, MON)).toBe("confirmed");
    expect(await confirm(ID, confirmToken(sent[0]), store, mail, env, MON)).toBe("already");
    const welcome = sent.find((m) => m.subject === "Welcome to Liftsmith")!;
    expect(welcome.headers).toMatchObject({ "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" });
    expect(welcome.text).toContain(env.postalAddress);
    expect(welcome.text).toContain(`/api/reminders/unsubscribe/?s=${ID}&t=${unsubToken(ID, env.secret)}`);
    expect(sent.filter((m) => m.subject === "Welcome to Liftsmith")).toHaveLength(1);
  });

  it("caps confirmation emails at three a day", async () => {
    const store = memoryStore();
    const { mail, sent } = fakeMail();
    await subscribe(ok(body()), store, mail, env, MON);
    for (let i = 0; i < 5; i++) await subscribe(ok(body({ resubscribe: true })), store, mail, env, MON + i);
    expect(sent.filter((m) => m.subject.startsWith("Confirm"))).toHaveLength(3);
  });

  it("refuses changes without the device's token", async () => {
    const store = memoryStore();
    const { mail } = fakeMail();
    await subscribe(ok(body()), store, mail, env, MON);
    expect((await subscribe(ok(body({ token: "c".repeat(64), email: "evil@example.com" })), store, mail, env, MON)).code).toBe(403);
    expect((await remove(ID, "c".repeat(64), store, mail, MON)).code).toBe(403);
  });

  it("asks again when the address changes", async () => {
    const { store, mail, sent } = await confirmed();
    const r = await subscribe(ok(body({ email: "new@example.com" })), store, mail, env, MON);
    expect(r.body.status).toBe("pending");
    expect(sent.at(-1)).toMatchObject({ to: "new@example.com", subject: "Confirm your Liftsmith emails" });
  });
});

describe("the signed-in account's own address", () => {
  const me = { accountId: "acc1", email: "lifter@example.com" };

  it("starts at once with a welcome, no confirmation email", async () => {
    const store = memoryStore();
    const { mail, sent } = fakeMail();
    const r = await subscribe(ok(body()), store, mail, env, MON - 3600_000, me);
    expect(r.body.status).toBe("confirmed");
    expect(sent.some((m) => m.subject.startsWith("Confirm"))).toBe(false);
    expect(sent.filter((m) => m.subject === "Welcome to Liftsmith")).toHaveLength(1);
    expect(store.subs.get(ID)).toMatchObject({ status: "confirmed", accountId: "acc1" });
  });

  it("still asks to confirm any other address", async () => {
    const store = memoryStore();
    const { mail, sent } = fakeMail();
    const r = await subscribe(ok(body({ email: "someone@else.com" })), store, mail, env, MON, me);
    expect(r.body.status).toBe("pending");
    expect(sent[0].subject).toBe("Confirm your Liftsmith emails");
    expect(store.subs.get(ID)!.accountId).toBeNull();
  });

  it("confirms an older pending subscription to that address on the next sync", async () => {
    const store = memoryStore();
    const { mail, sent } = fakeMail();
    await subscribe(ok(body()), store, mail, env, MON);
    const r = await subscribe(ok(body()), store, mail, env, MON + 1, me);
    expect(r.body.status).toBe("confirmed");
    expect(sent.filter((m) => m.subject === "Welcome to Liftsmith")).toHaveLength(1);
  });

  it("never turns an unsubscribed address back on from a sync, only when the lifter turns email on", async () => {
    const { store, mail } = await confirmed();
    await unsubscribe(ID, unsubToken(ID, env.secret), store, mail, env, MON);
    expect((await subscribe(ok(body()), store, mail, env, MON, me)).body.status).toBe("unsubscribed");
    expect((await subscribe(ok(body({ resubscribe: true })), store, mail, env, MON, me)).body.status).toBe("confirmed");
  });

  it("marks a signed-in under-18 as a teen even if the phone omitted the flag", async () => {
    const { resetDb, run } = await import("./db");
    await resetDb();
    await run("INSERT INTO sync_records (account_id, key, body, updated_at) VALUES (?, 'profile', ?, ?)", [
      "acc1",
      JSON.stringify({ birthYear: 2012 }),
      MON,
    ]);
    const store = memoryStore();
    const f = fakeMail();
    await subscribe(ok(body()), store, f.mail, env, MON - 3600_000, me);
    expect(store.subs.get(ID)!.plan.teen).toBe(true);
  });
});

describe("scheduling", () => {
  it("schedules the Monday email for the lifter's morning, in their time zone", async () => {
    const { sent } = await confirmed(MON - 3600_000);
    const week = sent.find((m) => m.subject === "Your training week")!;
    expect(week.scheduledAt).toBe(atTime(MON, "08:00", TZ));
    expect(week.idempotencyKey).toBe(`${ID}-reminder:2026-11-09`);
    expect(week.text).toContain("Unsubscribe from all Liftsmith emails");
  });

  it("doesn't schedule the same email twice when the job runs again", async () => {
    const { store, mail, sent } = await confirmed();
    const before = sent.length;
    await runDaily(store, mail, env, MON - 1800_000);
    expect(sent.length).toBe(before);
  });

  it("cancels a scheduled nudge once a workout makes it wrong", async () => {
    // Trained last Friday; Monday and Wednesday missed would mean a Thursday 08:00 nudge.
    const thu = addDays(MON, 3, TZ);
    const { store, mail, sent, cancelled } = await confirmed(thu - 6 * 3600_000);
    const nudge = sent.find((m) => m.subject === "Two training days slipped by");
    expect(nudge?.scheduledAt).toBe(atTime(thu, "08:00", TZ));
    // Wednesday night the phone reports a workout: the nudge is cancelled.
    await subscribe(ok(body({ lastWorkoutAt: thu - 5 * 3600_000, weekDays: 1 })), store, mail, env, thu - 4 * 3600_000);
    expect(cancelled).toHaveLength(1);
    expect(store.all.find((s) => s.key === "missed:2026-11-12")?.status).toBe("cancelled");
  });

  it("congratulates the first workout right away, once", async () => {
    const store = memoryStore();
    const f = fakeMail();
    const fresh = { lastWorkoutAt: null, firstWorkoutAt: null, streakWeeks: 0, startedAt: MON - 3600_000 };
    await subscribe(ok(body(fresh)), store, f.mail, env, MON);
    await confirm(ID, confirmToken(f.sent[0]), store, f.mail, env, MON);
    const at = atTime(MON, "18:30", TZ);
    const update = body({ ...fresh, lastWorkoutAt: at, firstWorkoutAt: at, weekDays: 1 });
    await subscribe(ok(update), store, f.mail, env, at + 3600_000);
    await subscribe(ok(update), store, f.mail, env, at + 7200_000);
    const first = f.sent.filter((m) => m.subject === "Your first workout is in the books");
    expect(first).toHaveLength(1);
    expect(first[0].scheduledAt).toBeUndefined();
  });

  it("caps email at one a day, three a week and one Pro email a fortnight", () => {
    const s = (day: number, kind: "reminder" | "pro" | "proComeback" = "reminder") => ({
      subId: ID,
      key: `${kind}:${day}`,
      kind,
      sendAt: atTime(addDays(MON, day, TZ), "08:00", TZ),
      resendId: null,
      status: "sent" as const,
    });
    const at = (day: number, h = 12) => atTime(addDays(MON, day, TZ), `${h}:00`, TZ);
    expect(capped({ kind: "missed", at: at(0) }, [s(0)], TZ)).toBe(true);
    expect(capped({ kind: "missed", at: at(1) }, [s(0)], TZ)).toBe(false);
    expect(capped({ kind: "missed", at: at(5) }, [s(0), s(2), s(4)], TZ)).toBe(true);
    expect(capped({ kind: "missed", at: at(8) }, [s(0), s(2), s(4)], TZ)).toBe(false);
    expect(capped({ kind: "pro", at: at(10) }, [s(0, "pro")], TZ)).toBe(true);
    expect(capped({ kind: "pro", at: at(15) }, [s(0, "pro")], TZ)).toBe(false);
    expect(capped({ kind: "proComeback", at: at(10) }, [s(0, "proComeback")], TZ)).toBe(true);
    expect(capped({ kind: "missed", at: at(0) }, [{ ...s(0), status: "cancelled" }], TZ)).toBe(false);
  });

  it("adds one getting-started email on a free day, never for under-18s, and only while its switch is on", async () => {
    // Welcomed on Saturday; Sunday's run finds Sunday free (Monday has the 08:00 note): the tour goes out at 10:00.
    const sun = addDays(MON, -1, TZ);
    const { store, mail, sent } = await confirmed(addDays(MON, -2, TZ) + 3600_000);
    await runDaily(store, mail, env, sun + 3600_000);
    const tour = sent.filter((m) => m.idempotencyKey.includes("tour:"));
    expect(tour).toHaveLength(1);
    expect(tour[0].scheduledAt).toBe(atTime(sun, "10:00", TZ));
    expect(tour[0].html).toContain("/email/en/01.jpg");

    for (const p of [{ teen: true }, { kinds: { tour: false } }]) {
      const store = memoryStore();
      const f = fakeMail();
      await subscribe(ok(body(p)), store, f.mail, env, addDays(MON, -2, TZ) + 3600_000);
      await confirm(ID, confirmToken(f.sent[0]), store, f.mail, env, addDays(MON, -2, TZ) + 3600_000);
      await runDaily(store, f.mail, env, sun + 3600_000);
      expect(f.sent.some((m) => m.idempotencyKey.includes("tour:"))).toBe(false);
    }
  });

  it("tells a signed-in lifter on Thursday evening which friends trained, on a day with nothing else", async () => {
    const thu = addDays(MON, 3, TZ);
    const store = memoryStore();
    const f = fakeMail();
    // Signed in, so the subscription has the account and starts at once.
    await subscribe(ok(body({ lastWorkoutAt: thu - 3600_000, weekDays: 2 })), store, f.mail, env, MON - 3600_000, {
      accountId: "acct",
      email: "lifter@example.com",
    });
    store.friends.set("acct", [
      { name: "Sam", workouts: 3 },
      { name: "Alex", workouts: 1 },
    ]);
    await runDaily(store, f.mail, env, thu + 3600_000);
    const m = f.sent.find((x) => x.subject === "Your friends this week");
    expect(m?.scheduledAt).toBe(atTime(thu, "18:00", TZ));
    expect(m?.text).toContain("Sam (3 times) and Alex (once) trained this week.");
    // Turned off, nothing.
    const g = fakeMail();
    const off = memoryStore();
    await subscribe(ok(body({ kinds: { friends: false } })), off, g.mail, env, MON - 3600_000, {
      accountId: "acct",
      email: "lifter@example.com",
    });
    off.friends.set("acct", [{ name: "Sam", workouts: 3 }]);
    await runDaily(off, g.mail, env, thu + 3600_000);
    expect(g.sent.some((x) => x.subject === "Your friends this week")).toBe(false);
  });

  it("emails a new best right away, at most once a week", async () => {
    const { store, mail, sent } = await confirmed();
    const best = (at: number) => ({ at, name: "Bench press", weightKg: 100, reps: 5 });
    await subscribe(ok(body({ best: best(MON) })), store, mail, env, MON + 3600_000);
    await subscribe(ok(body({ best: best(MON + 2 * 86_400_000) })), store, mail, env, MON + 2 * 86_400_000 + 3600_000);
    const bests = sent.filter((m) => m.subject === "New best: Bench press");
    expect(bests).toHaveLength(1);
    expect(bests[0].text).toContain("You moved 100 kg for 5 on Bench press");
  });

  it("names the first workout in the welcome when there isn't one yet", async () => {
    const store = memoryStore();
    const f = fakeMail();
    const fresh = { lastWorkoutAt: null, firstWorkoutAt: null, next: { names: ["Goblet squat", "Push-up", "Row"], minutes: 35 } };
    await subscribe(ok(body(fresh)), store, f.mail, env, MON, { accountId: "acct", email: "lifter@example.com" });
    expect(f.sent[0].subject).toBe("Welcome to Liftsmith");
    expect(f.sent[0].text).toContain("Your first workout is already planned: Goblet squat, Push-up, and Row, about 35 minutes.");
  });

  it("drops malformed email extras instead of refusing the subscription", () => {
    const c = checkBody(body({ week: { start: "x" }, best: { at: 1, name: "", weightKg: 1, reps: 1 }, next: { names: [1], minutes: 9 } }));
    expect(c.ok).toBe(true);
    if (c.ok) expect([c.body.plan.week, c.body.plan.best, c.body.plan.next]).toEqual([undefined, undefined, undefined]);
  });

  it("keeps a well-formed training season and drops a malformed one", () => {
    const season = { title: "Season 1: Ember", weeks: 10, start: MON, finale: MON + 63 * 86_400_000, end: MON + 70 * 86_400_000, tier: 4 };
    const good = checkBody(body({ season }));
    expect(good.ok && good.body.plan.season).toEqual(season);
    for (const bad of [
      { ...season, weeks: 30 },
      { ...season, tier: -1 },
      { ...season, finale: season.end },
      { ...season, title: "" },
    ]) {
      const c = checkBody(body({ season: bad }));
      expect(c.ok && c.body.plan.season).toBeUndefined();
    }
  });

  it("counts Sunday-week workouts when the stored plan has no firstDay", async () => {
    const sun = addDays(MON, -1, TZ);
    const thu = addDays(MON, 3, TZ);
    const store = memoryStore();
    const f = fakeMail();
    await subscribe(
      ok(
        body({
          weekStart: sun,
          weekDays: 2,
          streakWeeks: 1,
          lastWorkoutAt: atTime(addDays(MON, 2, TZ), "18:00", TZ),
        }),
      ),
      store,
      f.mail,
      env,
      MON - 3600_000,
      { accountId: "acc1", email: "lifter@example.com" },
    );
    await runDaily(store, f.mail, env, atTime(thu, "16:05", TZ));
    expect(store.all.some((s) => s.kind === "streak" && s.status !== "cancelled")).toBe(false);
    expect(f.sent.some((m) => m.html?.includes("0 of 3 workouts done this week"))).toBe(false);
  });

  it("sends nothing while a subscription is unconfirmed", async () => {
    const store = memoryStore();
    const { mail, sent } = fakeMail();
    await subscribe(ok(body()), store, mail, env, MON - 3600_000);
    expect(await schedule(store.subs.get(ID)!, store, mail, env, MON - 3600_000)).toBe(0);
    expect((await runDaily(store, mail, env, MON - 3600_000)).subs).toBe(0);
    expect(sent).toHaveLength(1);
  });
});

describe("one address on several devices", () => {
  const me = { accountId: "acc1", email: "lifter@example.com" };
  const PHONE = { id: "c".repeat(32), token: "d".repeat(64) };
  const BROWSER = { id: "e".repeat(32), token: "f".repeat(64) };
  const wed = addDays(MON, 2, TZ);
  const thu = addDays(MON, 3, TZ);
  // Trained Monday and Wednesday on the phone; the browser was last opened the Sunday before, after a full week.
  const phone = body({ ...PHONE, weekDays: 2, weekStart: MON, lastWorkoutAt: atTime(wed, "18:00", TZ), streakWeeks: 1 });
  const browser = body({
    ...BROWSER,
    weekDays: 3,
    weekStart: addDays(MON, -7, TZ),
    lastWorkoutAt: atTime(addDays(MON, -3, TZ), "18:00", TZ),
    streakWeeks: 1,
  });

  it("plans from the device that knows the newest workout, never from one left behind last week", async () => {
    const store = memoryStore();
    const f = fakeMail();
    await subscribe(ok(browser), store, f.mail, env, addDays(MON, -1, TZ), me);
    await subscribe(ok(phone), store, f.mail, env, atTime(wed, "19:00", TZ), me);
    // Thursday 16:05 Eastern, the daily job plans Friday: the phone's 2 of 3 needs no warning yet.
    await runDaily(store, f.mail, env, atTime(thu, "16:05", TZ));
    const live = store.all.filter((s) => s.status !== "cancelled" && s.key !== "welcome");
    expect(live.some((s) => s.kind === "streak")).toBe(false);
    expect(live.every((s) => s.subId === PHONE.id)).toBe(true);
  });

  it("cancels what the stale device had already scheduled once a fresher one reports", async () => {
    const store = memoryStore();
    const f = fakeMail();
    // Browser opened this week before any workouts: Friday looks like 0 of 3 with three days left.
    const empty = body({
      ...BROWSER,
      weekDays: 0,
      weekStart: MON,
      lastWorkoutAt: atTime(addDays(MON, -3, TZ), "18:00", TZ),
      streakWeeks: 1,
    });
    await subscribe(ok(empty), store, f.mail, env, addDays(MON, -1, TZ), me);
    await runDaily(store, f.mail, env, atTime(thu, "16:05", TZ));
    expect(store.all.find((s) => s.subId === BROWSER.id && s.kind === "streak")?.status).toBe("scheduled");
    // The phone syncs that evening: the browser's warning goes, and the phone has nothing to warn about.
    await subscribe(ok(phone), store, f.mail, env, atTime(thu, "19:00", TZ), me);
    expect(store.all.find((s) => s.subId === BROWSER.id && s.kind === "streak")?.status).toBe("cancelled");
    expect(store.all.some((s) => s.kind === "streak" && s.status !== "cancelled")).toBe(false);
  });

  it("does not schedule a streak warning from last week's numbers alone", async () => {
    const store = memoryStore();
    const f = fakeMail();
    await subscribe(ok(browser), store, f.mail, env, addDays(MON, -1, TZ), me);
    await runDaily(store, f.mail, env, atTime(thu, "16:05", TZ));
    expect(store.all.some((s) => s.kind === "streak" && s.status !== "cancelled")).toBe(false);
    expect(f.sent.some((m) => m.html?.includes("0 of 3 workouts done this week"))).toBe(false);
  });

  it("picks the subscription that already counted more days this week when the last workout matches", () => {
    const when = atTime(wed, "18:00", TZ);
    const low = ok(body({ ...BROWSER, weekDays: 0, weekStart: MON, lastWorkoutAt: when }));
    const high = ok(body({ ...PHONE, weekDays: 3, weekStart: MON, lastWorkoutAt: when }));
    const a = {
      id: BROWSER.id,
      accountId: me.accountId,
      email: me.email,
      tokenHash: "x",
      confirmHash: null,
      status: "confirmed" as const,
      kinds: {},
      plan: low.plan,
      consentAt: 1,
      createdAt: 1,
      updatedAt: 1,
      confirmedAt: 1,
      confirmSends: [],
    };
    const b = { ...a, id: PHONE.id, plan: high.plan, createdAt: 2 };
    expect(freshest([a, b])?.id).toBe(PHONE.id);
  });

  it("sends each email once when two devices are both up to date", async () => {
    const store = memoryStore();
    const f = fakeMail();
    await subscribe(ok(body({ ...BROWSER })), store, f.mail, env, MON - 7200_000, me);
    await subscribe(ok(body({ ...PHONE })), store, f.mail, env, MON - 3600_000, me);
    await runDaily(store, f.mail, env, MON - 1800_000);
    const week = store.all.filter((s) => s.key === "reminder:2026-11-09" && s.status !== "cancelled");
    expect(week.map((s) => s.subId)).toEqual([BROWSER.id]);
  });
});

describe("unsubscribe and delete", () => {
  it("one-click unsubscribe stops everything and cancels what's scheduled", async () => {
    const { store, mail, sent, cancelled } = await confirmed();
    expect(await unsubscribe(ID, "0".repeat(32), store, mail, env, MON - 1800_000)).toBe(false);
    expect(await unsubscribe(ID, unsubToken(ID, env.secret), store, mail, env, MON - 1800_000)).toBe(true);
    expect(store.subs.get(ID)!.status).toBe("unsubscribed");
    expect(cancelled.length).toBeGreaterThan(0);
    const n = sent.length;
    // The app keeps syncing, which must not quietly resubscribe them.
    expect((await subscribe(ok(body()), store, mail, env, MON)).body.status).toBe("unsubscribed");
    await runDaily(store, mail, env, MON);
    expect(sent.length).toBe(n);
    // Turning email back on in the app asks for a fresh confirmation.
    expect((await subscribe(ok(body({ resubscribe: true })), store, mail, env, MON)).body.status).toBe("pending");
  });

  it("deleting from the app erases the address and its history", async () => {
    const { store, mail } = await confirmed();
    expect((await remove(ID, TOKEN, store, mail, MON)).code).toBe(200);
    expect(store.subs.size).toBe(0);
    expect(store.all).toHaveLength(0);
    expect((await remove(ID, TOKEN, store, mail, MON)).code).toBe(404);
  });
});

it("plans in the subscriber's zone, not the server's", async () => {
  const tokyo = "Asia/Tokyo";
  const store = memoryStore();
  const f = fakeMail();
  const mon = zoned(2026, 11, 9, 0, 0, tokyo);
  await subscribe(ok(body({ tz: tokyo, weekStart: mon })), store, f.mail, env, mon - 3600_000);
  await confirm(ID, confirmToken(f.sent[0]), store, f.mail, env, mon - 3600_000);
  const week = f.sent.find((m) => m.subject === "Your training week")!;
  expect(parts(week.scheduledAt!, tokyo)).toMatchObject({ wd: 1, h: 8 });
});

describe("database store", () => {
  it("round-trips subscriptions and sends through libSQL", async () => {
    const { resetDb } = await import("./db");
    const { dbStore, resetRemindersDb } = await import("./remindersDb");
    await resetDb();
    resetRemindersDb();
    const store = dbStore();
    const f = fakeMail();
    await subscribe(ok(body()), store, f.mail, env, MON - 3600_000);
    expect(await confirm(ID, confirmToken(f.sent[0]), store, f.mail, env, MON - 3600_000)).toBe("confirmed");
    const sub = (await store.get(ID))!;
    expect(sub).toMatchObject({ email: "lifter@example.com", status: "confirmed", accountId: null, plan: { tz: TZ, days: [1, 3, 5] } });
    expect((await store.confirmed()).map((s) => s.id)).toEqual([ID]);
    const sends = await store.sends(ID, 0);
    expect(sends.map((s) => s.key).sort()).toEqual(["reminder:2026-11-09", "welcome"]);
    // Running again changes nothing; deleting removes it all.
    await runDaily(store, f.mail, env, MON - 1800_000);
    expect(await store.sends(ID, 0)).toHaveLength(2);
    expect((await store.confirmedTo("lifter@example.com")).map((s) => s.id)).toEqual([ID]);
    const { query } = await import("./db");
    const plan = await query<{ detail: string }>(
      "EXPLAIN QUERY PLAN SELECT * FROM reminder_subs WHERE email = 'x' AND status = 'confirmed'",
    );
    expect(plan.map((r) => r.detail).join(" ")).toContain("USING INDEX reminder_subs_email");
    await remove(ID, TOKEN, store, f.mail, MON);
    expect(await store.get(ID)).toBeNull();
    expect(await store.sends(ID, 0)).toEqual([]);
  });

  it("finds the friends an account follows who posted workouts, leaving out blocks, suspensions and hidden posts", async () => {
    const { resetDb, run } = await import("./db");
    const { dbStore } = await import("./remindersDb");
    await resetDb();
    const t = MON;
    const profile = (id: string, name: string, suspended = 0) =>
      run("INSERT INTO social_profiles (account_id, handle, name, agreed_at, created_at, suspended) VALUES (?, ?, ?, ?, ?, ?)", [
        id,
        id,
        name,
        t,
        t,
        suspended,
      ]);
    const follow = (b: string, accepted = 1) =>
      run("INSERT INTO follows (follower_id, followee_id, accepted, created_at) VALUES ('me', ?, ?, ?)", [b, accepted, t]);
    let n = 0;
    const post = (who: string, at: number, hidden = 0, audience = "all") =>
      run("INSERT INTO posts (id, account_id, workout_id, created_at, at, body, hidden, audience) VALUES (?, ?, ?, ?, ?, '{}', ?, ?)", [
        `p${++n}`,
        who,
        `w${n}`,
        at,
        at,
        hidden,
        audience,
      ]);
    await profile("sam", "Sam");
    await profile("alex", "Alex");
    await profile("muted", "Muted");
    await profile("gone", "Gone", 1);
    await profile("blocked", "Blocked");
    await profile("pending", "Pending");
    for (const f of ["sam", "alex", "muted", "gone", "blocked"]) await follow(f);
    await follow("pending", 0);
    await post("sam", t + 1);
    await post("sam", t + 2);
    await post("sam", t + 20, 0, "me"); // Only me: never leaks to followers
    await post("sam", t + 21, 0, "friends"); // One-way follow: sam does not follow me back
    await post("alex", t + 3);
    await post("alex", t + 22, 0, "friends"); // Mutual follow: included once alex follows me back
    await run("INSERT INTO follows (follower_id, followee_id, accepted, created_at) VALUES ('alex', 'me', 1, ?)", [t]);
    await post("muted", t + 23);
    await run("INSERT INTO mutes (muter_id, muted_id, created_at) VALUES ('me', 'muted', ?)", [t]);
    await post("alex", t - 10 * 86_400_000); // too old
    await post("alex", t + 4, 1); // hidden
    await post("gone", t + 5);
    await post("blocked", t + 6);
    await post("pending", t + 7);
    await run("INSERT INTO blocks (blocker_id, blocked_id, created_at) VALUES ('blocked', 'me', ?)", [t]);
    expect(await dbStore().friendActivity!("me", t - 86_400_000)).toEqual([
      { name: "Alex", workouts: 2 },
      { name: "Sam", workouts: 2 },
    ]);
  });

  it("unsubscribe stops every confirmed device subscription for the same email", async () => {
    const store = memoryStore();
    const f = fakeMail();
    const ID2 = "b".repeat(32);
    const TOK2 = "c".repeat(64);
    await subscribe(ok(body()), store, f.mail, env, MON - 3600_000);
    await confirm(ID, confirmToken(f.sent[0]), store, f.mail, env, MON - 3600_000);
    await subscribe(ok({ ...body(), id: ID2, token: TOK2 }), store, f.mail, env, MON - 3500_000);
    await confirm(ID2, confirmToken(f.sent.at(-1)!), store, f.mail, env, MON - 3500_000);
    expect((await store.confirmedTo("lifter@example.com")).map((s) => s.id).sort()).toEqual([ID, ID2].sort());
    expect(await unsubscribe(ID, unsubToken(ID, env.secret), store, f.mail, env, MON)).toBe(true);
    expect(await store.confirmedTo("lifter@example.com")).toEqual([]);
    expect((await store.get(ID))?.status).toBe("unsubscribed");
    expect((await store.get(ID2))?.status).toBe("unsubscribed");
  });
});
