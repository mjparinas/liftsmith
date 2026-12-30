import { beforeEach, describe, expect, it, vi } from "vitest";

import { deleteAccount } from "./accounts";
import {
  alertPain,
  alertQuiet,
  alertTrained,
  assignPlan,
  cleanCode,
  clientView,
  COACH_LIMITS,
  coachCleanup,
  forCoach,
  joinCoach,
  live,
  makeInvite,
  messages,
  newCode,
  overview,
  previewInvite,
  removePlan,
  roleOf,
  saveSetup,
  sendMessage,
  setAlerts,
  setNote,
  setRole,
  setShare,
  setTargets,
  stopCoach,
  unlink,
  unreadFrom,
} from "./coach";
import { setStatus, setTyping, touchSeen, TYPING_MS } from "./coachPresence";
import { query, resetDb, run } from "./db";
import { saveToken, setPushSender, type PushMessage } from "./push";
import { sync } from "./sync";

const NOW = 1_800_000_000_000;
const DAY = 86_400_000;

beforeEach(async () => {
  await resetDb();
  setPushSender(null);
});

const push = (account: string, events: Record<string, unknown>[], profile?: Record<string, unknown>) =>
  sync(account, `s-${account}`, {
    cursor: 0,
    events: events as { id: string; at: number }[],
    deleted: [],
    records: profile ? [{ key: "profile", value: { onboarded: true, ...profile }, updatedAt: NOW }] : [],
    first: false,
  });

describe("invite codes", () => {
  it("are 8 easy-to-read characters", () => {
    const c = newCode();
    expect(c).toMatch(/^[2-9A-HJ-NP-Z]{8}$/);
    expect(cleanCode(` ${c.slice(0, 4).toLowerCase()}-${c.slice(4)} `)).toBe(c);
    expect(cleanCode("ABCD-EFG0")).toBe("");
    expect(cleanCode(42)).toBe("");
  });

  it("a new code replaces the old one, and codes expire after a week", async () => {
    const a = await makeInvite("coach", NOW, "AAAABBBB");
    expect(a.expiresAt).toBe(NOW + COACH_LIMITS.inviteMs);
    await makeInvite("coach", NOW, "CCCCDDDD");
    expect(await previewInvite("client", "AAAABBBB", NOW)).toEqual({ error: "unknown" });
    expect(await previewInvite("client", "CCCCDDDD", NOW)).toMatchObject({ coach: { id: "coach" } });
    expect(await previewInvite("client", "CCCCDDDD", NOW + COACH_LIMITS.inviteMs + 1)).toEqual({ error: "unknown" });
  });

  it("shows the coach's name before the client agrees, and nothing is linked by looking", async () => {
    await push("coach", [], { name: "Sam" });
    await makeInvite("coach", NOW, "CCCCDDDD");
    expect(await previewInvite("client", "cccc-dddd", NOW)).toMatchObject({ coach: { id: "coach", name: "Sam" } });
    expect((await overview("coach", NOW)).clients).toEqual([]);
  });

  it("can't be used by the coach on themselves", async () => {
    await makeInvite("coach", NOW, "CCCCDDDD");
    expect(await joinCoach("coach", "CCCCDDDD", NOW)).toEqual({ error: "self" });
  });

  it("can't be guessed: tries are limited per hour", async () => {
    for (let i = 0; i < COACH_LIMITS.triesPerHour; i++) await previewInvite("client", "ZZZZZZZZ", NOW);
    expect(await previewInvite("client", "ZZZZZZZZ", NOW)).toEqual({ error: "slow" });
  });
});

describe("linking", () => {
  it("joins a client to the coach, both see each other, and joining twice adds nothing", async () => {
    await push("client", [], { name: "Alex" });
    await makeInvite("coach", NOW, "CCCCDDDD");
    expect(await joinCoach("client", "CCCCDDDD", NOW)).toMatchObject({ coach: { id: "coach" } });
    await joinCoach("client", "CCCCDDDD", NOW + 1);
    const coach = await overview("coach", NOW);
    expect(coach.clients).toEqual([{ id: "client", name: "Alex", since: NOW }]);
    // The invite made one of them a coach; the client stays a client, so their app shows only the client's pages.
    expect(coach.coach).toBe(true);
    const client = await overview("client", NOW);
    expect(client.coaches.map((c) => c.id)).toEqual(["coach"]);
    expect(client.coach).toBe(false);
  });

  it("caps coaches per client", async () => {
    for (let i = 0; i < COACH_LIMITS.coaches; i++) {
      await makeInvite(`coach${i}`, NOW, `AAAAAAA${"ABC"[i]}`);
      await joinCoach("client", `AAAAAAA${"ABC"[i]}`, NOW);
    }
    await makeInvite("another", NOW, "DDDDDDDD");
    expect(await joinCoach("client", "DDDDDDDD", NOW)).toEqual({ error: "full" });
  });

  it("either side can unlink, and the coach loses access at once", async () => {
    await makeInvite("coach", NOW, "CCCCDDDD");
    await joinCoach("client", "CCCCDDDD", NOW);
    expect(await clientView("coach", "client", NOW)).not.toBeNull();
    await unlink("client", "coach");
    expect(await clientView("coach", "client", NOW)).toBeNull();
    await joinCoach("client", "CCCCDDDD", NOW);
    await unlink("coach", "client");
    expect(await clientView("coach", "client", NOW)).toBeNull();
  });

  it("a deleted account leaves no invites or links behind", async () => {
    await makeInvite("coach", NOW, "CCCCDDDD");
    await joinCoach("client", "CCCCDDDD", NOW);
    await deleteAccount("coach");
    expect(await query("SELECT * FROM coach_links")).toEqual([]);
    expect(await query("SELECT * FROM coach_invites")).toEqual([]);
  });
});

describe("what a coach sees", () => {
  const set = {
    id: "set1",
    at: NOW - DAY,
    type: "set",
    sessionId: "w1",
    exerciseId: "bench",
    weight: 100,
    reps: 5,
    targetReps: 5,
    rir: 2,
    hrAvg: 140,
    hrMax: 160,
    hrEnd: 155,
    injuryPct: 0.8,
  };

  it("keeps only training fields", () => {
    expect(forCoach(set)).toEqual({
      id: "set1",
      at: NOW - DAY,
      type: "set",
      sessionId: "w1",
      exerciseId: "bench",
      weight: 100,
      reps: 5,
      targetReps: 5,
      rir: 2,
    });
    expect(forCoach({ id: "e", at: 1, type: "sessionEnd", sessionId: "w1", seconds: 3000, avgHr: 120, kcal: 300 })).toEqual({
      id: "e",
      at: 1,
      type: "sessionEnd",
      sessionId: "w1",
      seconds: 3000,
    });
    expect(forCoach({ id: "s", at: 1, type: "sessionStart", sessionId: "w1", gymId: "home", readiness: 40, minutes: 45 })).toEqual({
      id: "s",
      at: 1,
      type: "sessionStart",
      sessionId: "w1",
      minutes: 45,
    });
  });

  it("never sends health, body, cycle, injury, pain, notes or photos", () => {
    for (const type of [
      "bodyweight",
      "measure",
      "health",
      "cycle",
      "injury",
      "injuryRule",
      "pain",
      "note",
      "hrSeries",
      "checkin",
      "feel",
      "tdee",
    ])
      expect(forCoach({ id: "x", at: 1, type })).toBeNull();
    expect(forCoach(null)).toBeNull();
    expect(forCoach({ id: 1, at: 1, type: "set" })).toBeNull();
  });

  it("sends the client's recent training, oldest first, with their name and weekly goal", async () => {
    await push(
      "client",
      [
        {
          id: "old",
          at: NOW - COACH_LIMITS.historyMs - DAY,
          type: "set",
          sessionId: "w0",
          exerciseId: "bench",
          weight: 90,
          reps: 5,
          targetReps: 5,
          rir: 2,
        },
        { id: "cx", at: NOW - COACH_LIMITS.historyMs - DAY, type: "customExercise", exercise: { id: "custom-1", name: "Sled" } },
        { id: "bw", at: NOW - DAY, type: "bodyweight", kg: 80 },
        set,
        {
          id: "set2",
          at: NOW - DAY + 1000,
          type: "set",
          sessionId: "w1",
          exerciseId: "bench",
          weight: 100,
          reps: 5,
          targetReps: 5,
          rir: 2,
        },
      ],
      { name: "Alex", daysPerWeek: 4, bodyweight: 80 },
    );
    await makeInvite("coach", NOW, "CCCCDDDD");
    expect(await clientView("coach", "client", NOW)).toBeNull();
    await joinCoach("client", "CCCCDDDD", NOW);
    const v = await clientView("coach", "client", NOW);
    expect(v?.name).toBe("Alex");
    expect(v?.daysPerWeek).toBe(4);
    expect(v?.events.map((e) => e.id)).toEqual(["cx", "set1", "set2"]);
    expect(JSON.stringify(v)).not.toMatch(/hrAvg|bodyweight|injuryPct|"kg"/);
  });
});

describe("routines a coach assigns", () => {
  const CODE = "r1~UHVzaA~bench-press.4~lateral-raise.3.s~cable-pushdown.3";
  const linked = async () => {
    await makeInvite("coach", NOW, "CCCCDDDD");
    await joinCoach("client", "CCCCDDDD", NOW);
  };

  it("only go to the coach's own clients, and only as a routine code", async () => {
    expect(await assignPlan("coach", "client", "Push", CODE, NOW, "p1")).toEqual({ error: "notClient" });
    await linked();
    expect(await assignPlan("coach", "client", "Push", "<script>", NOW, "p1")).toEqual({ error: "bad" });
    expect(await assignPlan("coach", "client", "  ", CODE, NOW, "p1")).toEqual({ error: "bad" });
    expect(await assignPlan("coach", "client", "Push\nday", CODE, NOW, "p1")).toMatchObject({ id: "p1", name: "Push day" });
  });

  it("show on the client's side and in the coach's view, and the coach can take one back", async () => {
    await linked();
    await assignPlan("coach", "client", "Push", CODE, NOW, "p1");
    await assignPlan("coach", "client", "Pull", CODE, NOW + 1, "p2");
    expect((await overview("client", NOW)).plans.map((p) => p.name)).toEqual(["Pull", "Push"]);
    expect((await clientView("coach", "client", NOW))?.plans).toHaveLength(2);
    await removePlan("someone-else", "p1");
    await removePlan("coach", "p1");
    expect((await overview("client", NOW)).plans.map((p) => p.id)).toEqual(["p2"]);
  });

  it("are capped per client", async () => {
    await linked();
    for (let i = 0; i < COACH_LIMITS.plans; i++) await assignPlan("coach", "client", `R${i}`, CODE, NOW, `p${i}`);
    expect(await assignPlan("coach", "client", "One more", CODE, NOW, "px")).toEqual({ error: "full" });
  });

  it("go when the pair unlinks", async () => {
    await linked();
    await assignPlan("coach", "client", "Push", CODE, NOW, "p1");
    await unlink("client", "coach");
    expect((await overview("client", NOW)).plans).toEqual([]);
  });
});

describe("what a coach's new clients start with", () => {
  it("comes with the code, keeps only known answers, and survives a new code", async () => {
    expect(await saveSetup("coach", { goal: "strength", experience: "expert", days: 9 }, NOW)).toEqual({ goal: "strength" });
    await saveSetup("coach", { goal: "muscle", experience: "new", days: 3 }, NOW);
    await makeInvite("coach", NOW, "AAAABBBB");
    await makeInvite("coach", NOW, "CCCCDDDD");
    expect(await previewInvite("client", "CCCCDDDD", NOW)).toMatchObject({ setup: { goal: "muscle", experience: "new", days: 3 } });
    expect(await joinCoach("client", "CCCCDDDD", NOW)).toMatchObject({ setup: { days: 3 } });
    expect((await overview("coach", NOW)).setup).toEqual({ goal: "muscle", experience: "new", days: 3 });
  });

  it("is empty until the coach picks something", async () => {
    await makeInvite("coach", NOW, "CCCCDDDD");
    expect(await previewInvite("client", "CCCCDDDD", NOW)).toMatchObject({ setup: {} });
  });
});

describe("a coach's note to a client", () => {
  const linked = async () => {
    await makeInvite("coach", NOW, "CCCCDDDD");
    await joinCoach("client", "CCCCDDDD", NOW);
  };

  it("only goes to the coach's own clients", async () => {
    expect(await setNote("coach", "client", "Hi", NOW)).toEqual({ error: "notClient" });
    expect(await query("SELECT * FROM coach_notes")).toEqual([]);
  });

  it("shows on the client's side and in the coach's view, tidied and capped, and empty text clears it", async () => {
    await linked();
    await setNote("coach", "client", "  Squat day:\r\n\n\n\nkeep\u0007 it easy  ", NOW);
    const [n] = (await overview("client", NOW)).notes;
    expect(n).toEqual({ coachId: "coach", clientId: "client", text: "Squat day:\n\nkeep  it easy", at: NOW });
    expect((await clientView("coach", "client", NOW))?.note?.text).toBe("Squat day:\n\nkeep  it easy");
    await setNote("coach", "client", "x".repeat(900), NOW + 1);
    expect((await overview("client", NOW)).notes[0]?.text).toHaveLength(COACH_LIMITS.note);
    expect((await overview("client", NOW)).notes[0]?.at).toBe(NOW + 1);
    expect(await setNote("coach", "client", "   ", NOW + 2)).toBeNull();
    expect((await overview("client", NOW)).notes).toEqual([]);
  });

  it("goes when the pair unlinks or an account is deleted", async () => {
    await linked();
    await setNote("coach", "client", "Hi", NOW);
    await unlink("client", "coach");
    expect(await query("SELECT * FROM coach_notes")).toEqual([]);
    await joinCoach("client", "CCCCDDDD", NOW);
    await setNote("coach", "client", "Hi again", NOW);
    await saveSetup("coach", { days: 4 }, NOW);
    await deleteAccount("client");
    expect(await query("SELECT * FROM coach_notes")).toEqual([]);
    await deleteAccount("coach");
    expect(await query("SELECT * FROM coach_defaults")).toEqual([]);
  });
});

describe("chat between a coach and a client", () => {
  const sent: PushMessage[] = [];
  beforeEach(async () => {
    sent.length = 0;
    setPushSender(async (m) => {
      sent.push(m);
      return "ok";
    });
    await push("coach", [], { name: "Sam" });
    await push("client", [], { name: "Alex" });
    await makeInvite("coach", NOW, "CCCCDDDD");
    await joinCoach("client", "CCCCDDDD", NOW);
  });

  it("only goes between a linked pair, either way, and empty text sends nothing", async () => {
    expect(await sendMessage("stranger", "client", "hi", NOW)).toEqual({ error: "notLinked" });
    expect(await sendMessage("coach", "client", "  \n ", NOW)).toEqual({ error: "empty" });
    expect(await sendMessage("coach", "client", "How did squats feel?", NOW, "m1")).toMatchObject({ id: "m1", from: "coach" });
    expect(await sendMessage("client", "coach", "Heavy but good", NOW + 1, "m2")).toMatchObject({ id: "m2", from: "client" });
    const r = await messages("client", "coach", undefined, NOW + 2);
    expect(r).toMatchObject({ name: "Sam", more: false, them: "coach" });
    expect("messages" in r && r.messages.map((m) => m.text)).toEqual(["How did squats feel?", "Heavy but good"]);
    // The coach's side reads the same thread, and knows the other person is their client.
    const c = await messages("coach", "client", undefined, NOW + 3);
    expect(c).toMatchObject({ them: "client" });
    expect("messages" in c && c.messages.map((m) => m.from)).toEqual(["coach", "client"]);
    expect(await messages("stranger", "coach", undefined, NOW)).toEqual({ error: "notLinked" });
  });

  it("counts unread messages until the thread is opened", async () => {
    await sendMessage("coach", "client", "One", NOW, "m1");
    await sendMessage("coach", "client", "Two", NOW + 1, "m2");
    expect(await unreadFrom("client")).toEqual({ coach: 2 });
    expect(await unreadFrom("coach")).toEqual({});
    await messages("client", "coach", undefined, NOW + 2);
    expect(await unreadFrom("client")).toEqual({});
  });

  it("pages older messages", async () => {
    for (let i = 0; i < COACH_LIMITS.page + 3; i++) await sendMessage("coach", "client", `m${i}`, NOW + i, `id${i}`);
    const first = await messages("client", "coach", undefined, NOW + 1000);
    if (!("messages" in first)) throw new Error("not linked");
    expect(first.more).toBe(true);
    expect(first.messages).toHaveLength(COACH_LIMITS.page);
    const older = await messages("client", "coach", first.messages[0]!.at, NOW + 1000);
    expect("messages" in older && older.messages.map((m) => m.text)).toEqual(["m0", "m1", "m2"]);
  });

  it("pushes the message to the other side's phones, with the sender's name and a link to the thread", async () => {
    // One variant leaves the name off the body. Pin the day so this check stays on a line that names the sender.
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-12-06T12:00:00Z"));
    try {
      await saveToken("client", "tok-client-0123456789abcdef", "android", "en", NOW);
      await sendMessage("coach", "client", "See you Monday", NOW, "m1");
      expect(sent).toHaveLength(1);
      expect(sent[0]).toMatchObject({ token: "tok-client-0123456789abcdef", kind: "coachMsg", route: "#/trainer/m.coach" });
      expect(sent[0]!.body).toContain("Sam");
    } finally {
      vi.useRealTimers();
    }
  });

  it("sends a sticker as the whole message, refuses one it doesn't know, and pushes its emoji", async () => {
    await saveToken("client", "tok-client-0123456789abcdef", "android", "en", NOW);
    expect(await sendMessage("coach", "client", "", NOW, "m1", "nope")).toEqual({ error: "empty" });
    expect(await sendMessage("coach", "client", "ignored", NOW, "m1", "pr")).toEqual({
      id: "m1",
      from: "coach",
      text: "",
      at: NOW,
      sticker: "pr",
    });
    const r = await messages("client", "coach", undefined, NOW + 1);
    expect("messages" in r && r.messages).toEqual([{ id: "m1", from: "coach", text: "", at: NOW, sticker: "pr" }]);
    expect(sent[0]!.body).toContain("🏆");
  });

  it("sends a Giphy GIF as the whole message after resolving the id", async () => {
    vi.stubEnv("GIPHY_API_KEY", "test-key");
    const gif = {
      id: "gif1",
      title: "PR!",
      rating: "g",
      images: {
        fixed_width: {
          url: "https://media.giphy.com/media/gif1/200w.gif",
          webp: "https://media.giphy.com/media/gif1/200w.webp",
          width: "200",
          height: "100",
        },
        fixed_width_still: { url: "https://media.giphy.com/media/gif1/200w_s.gif" },
      },
    };
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => Response.json({ data: gif })),
    );
    await saveToken("client", "tok-client-0123456789abcdef", "android", "en", NOW);
    const m = await sendMessage("coach", "client", "ignored", NOW, "g1", undefined, "gif1");
    expect(m).toMatchObject({
      id: "g1",
      from: "coach",
      text: "",
      gif: { id: "gif1", title: "PR!" },
    });
    const r = await messages("client", "coach", undefined, NOW + 1);
    expect("messages" in r && r.messages[0]).toMatchObject({ gif: { id: "gif1" }, text: "" });
    expect(sent[0]!.body).toContain("GIF: PR!");
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("returns only newer messages after a time, and says when the other side read the thread", async () => {
    await sendMessage("coach", "client", "One", NOW, "m1");
    await sendMessage("coach", "client", "Two", NOW + 10, "m2");
    const r = await messages("coach", "client", undefined, NOW + 20, NOW);
    expect("messages" in r && r.messages.map((m) => m.id)).toEqual(["m2"]);
    // The client hasn't opened it yet; once they do, the coach sees when.
    expect(r).toMatchObject({ seen: 0 });
    await messages("client", "coach", undefined, NOW + 30);
    expect(await messages("coach", "client", undefined, NOW + 40)).toMatchObject({ seen: NOW + 30 });
  });

  it("shows typing for a few seconds, only to the person typed to, and sending ends it", async () => {
    await setTyping("client", "coach", NOW);
    expect(await messages("coach", "client", undefined, NOW + 1000)).toMatchObject({ typing: true });
    expect(await messages("coach", "client", undefined, NOW + TYPING_MS + 1)).toMatchObject({ typing: false });
    await setTyping("client", "coach", NOW + 10_000);
    await sendMessage("client", "coach", "Done", NOW + 11_000, "m1");
    expect(await messages("coach", "client", undefined, NOW + 12_000)).toMatchObject({ typing: false });
  });

  it("shows online while active, offline with when after that, and never when they appear offline", async () => {
    await touchSeen("client", NOW);
    expect(await messages("coach", "client", undefined, NOW + 60_000)).toMatchObject({ presence: { state: "online", until: 0 } });
    expect(await messages("coach", "client", undefined, NOW + 10 * 60_000)).toMatchObject({
      presence: { state: "offline", seenAt: NOW },
    });
    await setStatus("client", "offline", 0, NOW + 11 * 60_000);
    const r = await messages("coach", "client", undefined, NOW + 11 * 60_000 + 1);
    expect("presence" in r && r.presence).toEqual({ state: "offline", until: 0 });
  });

  it("ends a picked status at its time, and holds pushes on Do not disturb and vacation", async () => {
    await saveToken("client", "tok-client-0123456789abcdef", "android", "en", NOW);
    expect(await setStatus("client", "vacation", NOW + 7 * DAY, NOW)).toEqual({ status: "vacation", until: NOW + 7 * DAY });
    expect(await messages("coach", "client", undefined, NOW + DAY)).toMatchObject({
      presence: { state: "vacation", until: NOW + 7 * DAY },
    });
    await sendMessage("coach", "client", "Enjoy the trip", NOW + DAY, "m1");
    expect(sent).toHaveLength(0);
    // After the vacation it's automatic again, and pushes go.
    await sendMessage("coach", "client", "Welcome back", NOW + 8 * DAY, "m2");
    expect(sent).toHaveLength(1);
    expect(await setStatus("client", "dnd", 0, NOW + 8 * DAY)).toEqual({ status: "dnd", until: 0 });
    await sendMessage("coach", "client", "Quiet", NOW + 8 * DAY + 1, "m3");
    expect(sent).toHaveLength(1);
    expect(await setStatus("client", "sleeping", 0, NOW)).toEqual({ error: "bad" });
  });

  it("lists everyone to message with presence, unread, typing and the newest message", async () => {
    await setStatus("coach", "busy", NOW + 3_600_000, NOW);
    await sendMessage("coach", "client", "How was it?", NOW + 1, "m1");
    await setTyping("coach", "client", NOW + 2);
    const r = await live("client", NOW + 3);
    expect(r.me).toEqual({ status: "auto", until: 0 });
    expect(r.people).toEqual([
      {
        id: "coach",
        name: "Sam",
        them: "coach",
        presence: { state: "busy", until: NOW + 3_600_000 },
        unread: 1,
        typing: true,
        seen: NOW + 1,
        last: { id: "m1", from: "coach", text: "How was it?", at: NOW + 1 },
      },
    ]);
    expect((await live("coach", NOW + 4)).me).toEqual({ status: "busy", until: NOW + 3_600_000 });
    // Asking marked the client active, so the coach sees them online.
    expect((await live("coach", NOW + 5)).people[0]).toMatchObject({ id: "client", them: "client", presence: { state: "online" } });
  });

  it("goes when the pair unlinks or an account is deleted", async () => {
    await sendMessage("coach", "client", "Hi", NOW, "m1");
    await unlink("client", "coach");
    expect(await query("SELECT * FROM coach_messages")).toEqual([]);
    expect(await query("SELECT * FROM coach_reads")).toEqual([]);
    expect(
      coachCleanup("x")
        .map((q) => q.sql)
        .join(" "),
    ).toMatch(/coach_messages.*coach_reads.*coach_shares.*coach_alerts.*coach_prefs/);
  });
});

describe("body data a client shares", () => {
  beforeEach(async () => {
    await push(
      "client",
      [
        { id: "w1", at: NOW - 40 * DAY, type: "bodyweight", kg: 82 },
        { id: "w2", at: NOW - DAY, type: "bodyweight", kg: 80, bodyFat: 18.5 },
        { id: "m1", at: NOW - DAY, type: "measure", site: "waist", cm: 84 },
        { id: "p1", at: NOW - DAY, type: "photo", note: "private" },
      ],
      { name: "Alex", sex: "female", heightCm: 168 },
    );
    await makeInvite("coach", NOW, "CCCCDDDD");
    await joinCoach("client", "CCCCDDDD", NOW);
  });

  it("is off until the client turns it on, and only for their own coach", async () => {
    expect((await clientView("coach", "client", NOW))?.body).toBeNull();
    expect(await setShare("client", "stranger", true, NOW)).toEqual({ error: "notClient" });
    expect(await setShare("client", "coach", true, NOW)).toBe(true);
    const body = (await clientView("coach", "client", NOW))?.body;
    expect(body).toEqual({
      sex: "female",
      heightCm: 168,
      weights: [
        { at: NOW - 40 * DAY, kg: 82 },
        { at: NOW - DAY, kg: 80, bodyFat: 18.5 },
      ],
      measures: [{ at: NOW - DAY, site: "waist", cm: 84 }],
      food: [],
    });
    expect(JSON.stringify(body)).not.toContain("private");
    expect((await overview("client", NOW)).bodyShared).toEqual(["coach"]);
    expect((await overview("coach", NOW)).sharesBody).toEqual(["client"]);
    expect(await setShare("client", "coach", false, NOW)).toBe(false);
    expect((await clientView("coach", "client", NOW))?.body).toBeNull();
  });

  it("stops when the pair unlinks", async () => {
    await setShare("client", "coach", true, NOW);
    await unlink("coach", "client");
    expect(await query("SELECT * FROM coach_shares")).toEqual([]);
  });
});

describe("sharing item by item", () => {
  beforeEach(async () => {
    await push(
      "client",
      [
        { id: "e1", at: NOW - DAY, type: "sessionEnd", sessionId: "w1", seconds: 3000, avgHr: 130, maxHr: 170, kcal: 320 },
        { id: "n1", at: NOW - DAY, type: "note", sessionId: "w1", exerciseId: "squat", text: "Left knee tight" },
        { id: "sn1", at: NOW - DAY, type: "sessionNote", sessionId: "w1", name: "Legs", text: "Felt strong" },
        { id: "f1", at: NOW - DAY, type: "feel", energy: -1, sore: true },
        { id: "h1", at: NOW - DAY, type: "health", metric: "sleep", day: "2027-01-14", value: 6.5 },
        { id: "h2", at: NOW - DAY, type: "health", metric: "kcalIn", day: "2027-01-14", value: 2100 },
        { id: "c1", at: NOW - DAY, type: "cycle", day: NOW - 3 * DAY },
        { id: "b1", at: NOW - DAY, type: "bodyweight", kg: 70 },
        { id: "ph1", at: NOW - DAY, type: "photo", data: "x" },
      ],
      { name: "Alex" },
    );
    await makeInvite("coach", NOW, "EEEEFFFF");
  });
  // Everything here was logged at the same moment, so compare the kinds in a fixed order.
  const types = async () => (await clientView("coach", "client", NOW))!.events.map((e) => String(e.type)).sort();

  it("starts with training only, and the consent screen's switches are saved with the join", async () => {
    await joinCoach("client", "EEEEFFFF", NOW, ["hr", "notes", "nonsense", "hr"]);
    const view = (await clientView("coach", "client", NOW))!;
    expect(view.shares).toEqual(["hr", "notes"]);
    expect(view.events.find((e) => e.type === "sessionEnd")).toMatchObject({ avgHr: 130, maxHr: 170, kcal: 320 });
    expect(await types()).toEqual(["note", "sessionEnd", "sessionNote"]);
    expect((await overview("client", NOW)).shared).toEqual({ coach: ["hr", "notes"] });
    expect((await overview("coach", NOW)).sharesWithMe).toEqual({ client: ["hr", "notes"] });
  });

  it("each switch adds only its own kind, food stays with body data, and photos never leave", async () => {
    await joinCoach("client", "EEEEFFFF", NOW);
    expect(await types()).toEqual(["sessionEnd"]);
    expect((await clientView("coach", "client", NOW))!.events[0]).not.toHaveProperty("avgHr");
    await setShare("client", "coach", true, NOW, "health");
    expect(await types()).toEqual(["feel", "health", "sessionEnd"]);
    expect((await clientView("coach", "client", NOW))!.events.find((e) => e.type === "health")).toMatchObject({ metric: "sleep" });
    await setShare("client", "coach", true, NOW, "cycle");
    expect(await types()).toEqual(["cycle", "feel", "health", "sessionEnd"]);
    await setShare("client", "coach", false, NOW, "health");
    expect(await types()).toEqual(["cycle", "sessionEnd"]);
    // An unknown kind is body data, never a column from the request.
    expect(await setShare("client", "coach", true, NOW, "photo; DROP TABLE coach_shares")).toBe(true);
    expect((await clientView("coach", "client", NOW))!.shares).toEqual(["body", "cycle"]);
    expect(await types()).toEqual(["cycle", "sessionEnd"]);
  });

  it("the heart rate fields on a set travel only with heart rate on", () => {
    const set = {
      id: "s",
      at: 1,
      type: "set",
      sessionId: "w1",
      exerciseId: "bench",
      weight: 100,
      reps: 5,
      targetReps: 5,
      hrAvg: 140,
      hrMax: 160,
    };
    expect(forCoach(set)).not.toHaveProperty("hrAvg");
    expect(forCoach(set, { hr: true })).toMatchObject({ hrAvg: 140, hrMax: 160 });
    expect(
      forCoach({ id: "p", at: 1, type: "photo" }, { hr: true, notes: true, health: true, body: true, pain: true, cycle: true }),
    ).toBeNull();
  });
});

describe("alerts to a coach", () => {
  const sent: PushMessage[] = [];
  beforeEach(async () => {
    sent.length = 0;
    setPushSender(async (m) => {
      sent.push(m);
      return "ok";
    });
    await push("client", [], { name: "Alex" });
    await makeInvite("coach", NOW - 10 * DAY, "CCCCDDDD");
    await joinCoach("client", "CCCCDDDD", NOW - 10 * DAY);
    await saveToken("coach", "tok-coach-0123456789abcdef", "ios", "en", NOW);
  });

  it("tell the coach once per finished workout, and never about old ones", async () => {
    await alertTrained("client", [{ type: "sessionEnd", at: NOW - 60_000 }], NOW);
    await alertTrained("client", [{ type: "sessionEnd", at: NOW - 60_000 }], NOW + 1000);
    await alertTrained("client", [{ type: "sessionEnd", at: NOW - 3 * DAY }], NOW);
    expect(sent.map((m) => [m.kind, m.route])).toEqual([["coachTrained", "#/trainer/c.client"]]);
  });

  it("tell the coach once when a client goes a week without training, and again after they train", async () => {
    expect(await alertQuiet(NOW)).toBe(1);
    expect(await alertQuiet(NOW + DAY)).toBe(0);
    expect(sent.map((m) => m.kind)).toEqual(["coachQuiet"]);
    await alertTrained("client", [{ type: "sessionEnd", at: NOW + DAY }], NOW + DAY);
    expect(await alertQuiet(NOW + DAY + 2 * 7 * DAY)).toBe(1);
  });

  it("stay quiet when the coach turns them off", async () => {
    await setAlerts("coach", false, NOW);
    await alertTrained("client", [{ type: "sessionEnd", at: NOW - 60_000 }], NOW);
    expect(await alertQuiet(NOW)).toBe(0);
    expect(sent).toEqual([]);
    expect((await overview("coach", NOW)).alerts).toBe(false);
  });
});

describe("physio support", () => {
  beforeEach(async () => {
    await push(
      "client",
      [
        { id: "i1", at: NOW - 5 * DAY, type: "injury", injuryId: "knee1", part: "knee" },
        { id: "r1", at: NOW - 5 * DAY, type: "injuryRule", injuryId: "knee1", action: "light", pct: 70, ack: true },
        { id: "p1", at: NOW - DAY, type: "pain", injuryId: "knee1", score: 4, sessionId: "s1", exerciseId: "wall-sit" },
        { id: "c1", at: NOW - DAY, type: "cycle", flow: "light" },
      ],
      { name: "Alex" },
    );
    await makeInvite("coach", NOW, "CCCCDDDD");
    await joinCoach("client", "CCCCDDDD", NOW);
  });

  it("sends pain and injuries only when the client shares them, and never the rest of the health side", async () => {
    const types = async () => (await clientView("coach", "client", NOW))!.events.map((e) => e.type);
    expect(await types()).toEqual([]);
    expect((await clientView("coach", "client", NOW))!.pain).toBe(false);
    expect(await setShare("client", "coach", true, NOW, "pain")).toBe(true);
    const view = (await clientView("coach", "client", NOW))!;
    expect(view.pain).toBe(true);
    expect(view.body).toBeNull();
    expect(view.events).toEqual([
      { id: "i1", at: NOW - 5 * DAY, type: "injury", injuryId: "knee1", part: "knee" },
      { id: "p1", at: NOW - DAY, type: "pain", injuryId: "knee1", score: 4, sessionId: "s1", exerciseId: "wall-sit" },
    ]);
    expect((await overview("client", NOW)).painShared).toEqual(["coach"]);
    expect((await overview("coach", NOW)).sharesPain).toEqual(["client"]);
    // Body data is its own switch.
    await setShare("client", "coach", true, NOW, "body");
    expect((await clientView("coach", "client", NOW))!.pain).toBe(true);
    await setShare("client", "coach", false, NOW, "pain");
    expect(await types()).toEqual([]);
    expect((await clientView("coach", "client", NOW))!.body).not.toBeNull();
  });

  it("physio is one of the roles, and coaches who picked physio before keep it", async () => {
    expect(await setRole("coach", "physio", NOW)).toBe("physio");
    await setAlerts("coach", false, NOW);
    expect((await overview("coach", NOW)).role).toBe("physio");
    expect((await overview("coach", NOW)).alerts).toBe(false);
    expect((await overview("client", NOW)).coaches[0]).toMatchObject({ id: "coach", role: "physio" });
    // Picking another role leaves physio behind.
    await setRole("coach", "coach", NOW);
    expect(await roleOf("coach")).toBe("coach");
    // A row from the old "I coach as" picker: physio there wins over a role.
    await run("UPDATE coach_prefs SET kind = 'physio', role = 'trainer' WHERE account_id = ?", ["coach"]);
    expect(await roleOf("coach")).toBe("physio");
    await run("UPDATE coach_prefs SET kind = 'trainer', role = NULL WHERE account_id = ?", ["coach"]);
    expect(await roleOf("coach")).toBeNull();
  });

  it("stops coaching and removes the coach role, marker, invite, private media, and unowned programs while preserving bought ones", async () => {
    await setRole("coach", "physio", NOW);
    await makeInvite("coach", NOW);
    await run(
      "INSERT INTO coach_videos (id, coach_id, client_id, path, lift, question, at) VALUES ('v1', 'coach', 'client', '', 'bench-press', '', ?)",
      [NOW],
    );
    await run(
      "INSERT INTO coach_checkin_photos (checkin_id, question_id, coach_id, client_id, data, at) VALUES ('ck1', 'q1', 'coach', 'client', 'data:image/jpeg;base64,abc', ?)",
      [NOW],
    );
    await run(
      "INSERT INTO coach_programs (id, coach_id, title, about, level, goal, weeks, days, phases, in_order, price, currency, listed, hidden, created_at, updated_at) VALUES ('prog-free', 'coach', 'Free', '', 'any', 'strength', 4, '[]', '', 0, 0, 'usd', 1, 0, ?, ?)",
      [NOW, NOW],
    );
    await run(
      "INSERT INTO coach_programs (id, coach_id, title, about, level, goal, weeks, days, phases, in_order, price, currency, listed, hidden, created_at, updated_at) VALUES ('prog-paid', 'coach', 'Paid', '', 'any', 'strength', 4, '[]', '', 0, 29, 'usd', 1, 0, ?, ?)",
      [NOW, NOW],
    );
    await run("INSERT INTO program_owners (program_id, account_id, payment_id, at) VALUES ('prog-paid', 'buyer', 'pi_1', ?)", [NOW]);
    await stopCoach("coach");
    expect(await roleOf("coach")).toBeNull();
    expect((await overview("coach", NOW)).coach).toBe(false);
    expect((await overview("coach", NOW)).invite).toBeNull();
    expect(await query("SELECT id FROM coach_videos WHERE coach_id = 'coach'")).toEqual([]);
    expect(await query("SELECT checkin_id FROM coach_checkin_photos WHERE coach_id = 'coach'")).toEqual([]);
    expect(await query("SELECT id, listed FROM coach_programs WHERE coach_id = 'coach'")).toEqual([{ id: "prog-paid", listed: 0 }]);
  });

  it("a routine can say how many times a week, and only 1 to 7", async () => {
    const a = await assignPlan("coach", "client", "Knee", "r1~S25lZQ~wall-sit.3~rehab", NOW, "p1", 3);
    expect(a).toMatchObject({ perWeek: 3, code: "r1~S25lZQ~wall-sit.3~rehab" });
    const b = await assignPlan("coach", "client", "Other", "r1~S25lZQ~wall-sit.3", NOW, "p2", 9);
    expect(b).not.toHaveProperty("perWeek");
    const plans = (await clientView("coach", "client", NOW))!.plans;
    expect(plans.find((p) => p.id === "p1")?.perWeek).toBe(3);
    expect(plans.find((p) => p.id === "p2")).not.toHaveProperty("perWeek");
  });

  it("takes routine codes with parts and the rehab area, and tells the client (2026-11-15)", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-12-06T12:00:00Z"));
    const sent: PushMessage[] = [];
    setPushSender(async (m) => {
      sent.push(m);
      return "ok";
    });
    try {
      await saveToken("client", "tok-client-0123456789abcdef", "android", "en", NOW);
      const code = "r1~S25lZQ~wall-sit.3~w:cat-cow,leg-swings~c:rowing-machine:15~h:knee:3~rehab";
      expect(await assignPlan("coach", "client", "Knee", code, NOW, "p1", 3)).toMatchObject({ code });
      expect(sent.map((m) => [m.kind, m.route])).toEqual([["coachPlan", `#/routine/${code}`]]);
      expect(sent[0]!.body).toMatch(/sent you a program: Knee\. Tap to save it\.$/);
    } finally {
      setPushSender(null);
      vi.useRealTimers();
    }
  });

  it("tells the client when a program is taken back (2026-11-22)", async () => {
    const sent: PushMessage[] = [];
    setPushSender(async (m) => {
      sent.push(m);
      return "ok";
    });
    await saveToken("client", "tok-client-0123456789abcdef", "android", "en", NOW);
    await assignPlan("coach", "client", "Knee", "r1~S25lZQ~wall-sit.3~rehab", NOW, "p1");
    sent.length = 0;
    await removePlan("coach", "p1");
    expect((await overview("client", NOW)).plans).toEqual([]);
    expect(sent.map((m) => [m.kind, m.route])).toEqual([["coachPlanEnd", "#/today"]]);
    expect(sent[0]!.body).toMatch(/took back Knee/);
    setPushSender(null);
  });

  it("high pain pushes the coach once in a day, only when shared and with alerts on", async () => {
    const sent: PushMessage[] = [];
    setPushSender(async (m) => {
      sent.push(m);
      return "ok";
    });
    await saveToken("coach", "tok-coach-0123456789abcdef", "android", "en", NOW);
    const high = [{ type: "pain", at: NOW - 60_000, score: 7 }];
    await alertPain("client", high, NOW);
    expect(sent).toEqual([]);
    await setShare("client", "coach", true, NOW, "pain");
    await alertPain("client", [{ type: "pain", at: NOW - 60_000, score: 3 }], NOW);
    await alertPain("client", [{ type: "pain", at: NOW - DAY, score: 9 }], NOW);
    expect(sent).toEqual([]);
    await alertPain("client", high, NOW);
    await alertPain("client", high, NOW + 3_600_000);
    expect(sent.map((m) => [m.kind, m.body, m.route])).toEqual([
      ["coachPain", expect.stringMatching(/^Alex rated their pain 7\/10\. Worth checking in\.?$/), "#/trainer/c.client"],
    ]);
    await setAlerts("coach", false, NOW);
    await alertPain("client", high, NOW + DAY);
    expect(sent).toHaveLength(1);
  });
});

describe("nutrition targets from the coach", () => {
  beforeEach(async () => {
    await push(
      "client",
      [
        { id: "k1", at: NOW - 2 * DAY, type: "health", metric: "kcalIn", day: "2027-01-13", value: 2100 },
        { id: "k2", at: NOW - DAY, type: "health", metric: "kcalIn", day: "2027-01-13", value: 2300 },
        { id: "p1", at: NOW - DAY, type: "health", metric: "protein", day: "2027-01-13", value: 120 },
        { id: "s1", at: NOW - DAY, type: "health", metric: "sleep", day: "2027-01-13", value: 400 },
        { id: "old", at: NOW - 60 * DAY, type: "health", metric: "kcalIn", day: "2026-11-15", value: 2000 },
      ],
      { name: "Alex" },
    );
    await makeInvite("coach", NOW, "CCCCDDDD");
    await joinCoach("client", "CCCCDDDD", NOW);
  });

  it("only go to the coach's own clients, keep numbers in range, and all empty clears them", async () => {
    expect(await setTargets("stranger", "client", { kcal: 2400, protein: 160 }, NOW)).toEqual({ error: "notClient" });
    expect(await setTargets("coach", "client", { kcal: 2400.4, protein: 9999 }, NOW)).toEqual({
      coachId: "coach",
      clientId: "client",
      kcal: 2400,
      protein: null,
      carbs: null,
      fat: null,
      kcalRest: null,
      at: NOW,
    });
    expect(await setTargets("coach", "client", { kcal: 2500, protein: 150 }, NOW + 1)).toMatchObject({ kcal: 2500, protein: 150 });
    expect((await overview("client", NOW)).targets).toEqual([
      { coachId: "coach", clientId: "client", kcal: 2500, protein: 150, carbs: null, fat: null, kcalRest: null, at: NOW + 1 },
    ]);
    expect((await clientView("coach", "client", NOW))?.targets).toMatchObject({ kcal: 2500, protein: 150 });
    expect(await setTargets("coach", "client", { kcal: null, protein: "x" }, NOW)).toBeNull();
    expect((await overview("client", NOW)).targets).toEqual([]);
  });

  it("keep carbs, fat and a rest-day number, which needs a training-day one", async () => {
    expect(await setTargets("coach", "client", { kcal: 2600, kcalRest: 2200, protein: 160, carbs: 300, fat: 80 }, NOW)).toMatchObject({
      kcal: 2600,
      kcalRest: 2200,
      carbs: 300,
      fat: 80,
    });
    expect(await setTargets("coach", "client", { kcalRest: 2200, protein: 160 }, NOW)).toMatchObject({ kcal: null, kcalRest: null });
    expect(await setTargets("coach", "client", { carbs: 5000, fat: 2 }, NOW)).toBeNull();
  });

  it("are protein only for a client under 18, and the coach is told", async () => {
    await push("teen", [], { name: "Sam", birthYear: 2012 });
    await makeInvite("coach", NOW, "GGGGHHHH");
    await joinCoach("teen", "GGGGHHHH", NOW);
    expect(await setTargets("coach", "teen", { kcal: 1800, protein: 110, carbs: 200, fat: 50 }, NOW)).toMatchObject({
      kcal: null,
      protein: 110,
      carbs: null,
      fat: null,
    });
    expect((await clientView("coach", "teen", NOW))?.teen).toBe(true);
    expect((await clientView("coach", "client", NOW))?.teen).toBe(false);
  });

  it("refuses Share body data for someone under 18 until body composition is on, and strips body fat until then", async () => {
    await push("teen", [{ id: "tw1", at: NOW - DAY, type: "bodyweight", kg: 60, bodyFat: 20 }], { name: "Sam", birthYear: 2012 });
    await makeInvite("coach", NOW, "KKKKLLLL");
    await joinCoach("teen", "KKKKLLLL", NOW);
    expect(await setShare("teen", "coach", true, NOW, "body")).toBe(false);
    // If body sharing was somehow already on, body fat still stays off without bodyComp.
    await run("INSERT INTO coach_shares (coach_id, client_id, body, updated_at) VALUES (?, ?, 1, ?)", ["coach", "teen", NOW]);
    expect((await clientView("coach", "teen", NOW))?.body?.weights).toEqual([{ at: NOW - DAY, kg: 60 }]);
    await run("UPDATE sync_records SET body = ?, updated_at = ? WHERE account_id = ? AND key = 'profile'", [
      JSON.stringify({ onboarded: true, name: "Sam", birthYear: 2012, bodyComp: true }),
      NOW + 1,
      "teen",
    ]);
    expect(await setShare("teen", "coach", true, NOW, "body")).toBe(true);
    expect((await clientView("coach", "teen", NOW))?.body?.weights).toEqual([{ at: NOW - DAY, kg: 60, bodyFat: 20 }]);
  });

  it("the client's food days reach the coach only with body sharing on, newest number per day, last 30 days", async () => {
    expect((await clientView("coach", "client", NOW))?.body).toBeNull();
    await setShare("client", "coach", true, NOW);
    expect((await clientView("coach", "client", NOW))?.body?.food).toEqual([{ day: "2027-01-13", kcal: 2300, protein: 120 }]);
  });

  it("go when the pair unlinks or an account is deleted", async () => {
    await setTargets("coach", "client", { kcal: 2400, protein: 160 }, NOW);
    await unlink("client", "coach");
    expect(await query("SELECT * FROM coach_targets")).toEqual([]);
    expect(coachCleanup("x").some((q) => q.sql.includes("coach_targets"))).toBe(true);
  });
});

describe("personal trainer or coach", () => {
  it("a coach picks a role, their clients see it, and alerts stay as they were", async () => {
    await makeInvite("coach", NOW, "EEEEFFFF");
    expect(((await previewInvite("client", "EEEEFFFF", NOW)) as { coach: { role?: string } }).coach.role).toBeUndefined();
    await setAlerts("coach", false, NOW);
    expect(await setRole("coach", "trainer", NOW)).toBe("trainer");
    expect(await setRole("coach", "wizard", NOW)).toBeNull();
    await setRole("coach", "coach", NOW);
    expect(((await previewInvite("client", "EEEEFFFF", NOW)) as { coach: { role?: string } }).coach.role).toBe("coach");
    await joinCoach("client", "EEEEFFFF", NOW);
    expect((await overview("client", NOW)).coaches[0]).toMatchObject({ id: "coach", role: "coach" });
    expect((await overview("coach", NOW)).role).toBe("coach");
    expect((await overview("coach", NOW)).alerts).toBe(false);
  });
});
