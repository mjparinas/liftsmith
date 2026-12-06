import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { query, resetDb } from "./db";
import { MAX_TOKENS, pushConfigured, setPushSender, type PushMessage } from "./push";
import { handle } from "./social";

const NOW = 1_800_000_000_000;
const call = (who: string, op: string, b: Record<string, unknown> = {}) => handle(who, { op, ...b }, NOW);
const TOKEN = (k: string) => `tok-${k}-${"x".repeat(30)}`;
let sent: PushMessage[] = [];

beforeEach(async () => {
  await resetDb();
  sent = [];
  setPushSender(async (m) => (sent.push(m), m.token.startsWith("tok-dead") ? "gone" : "ok"));
  await call("acc-a", "join", { handle: "alex", name: "Alex", agree: true });
  await call("acc-b", "join", { handle: "blair", name: "Blair", agree: true });
});
afterEach(() => setPushSender(null));

describe("Friends push notifications", () => {
  it("tells the other lifter in their phone's language, and opens Friends", async () => {
    await call("acc-a", "pushToken", { token: TOKEN("a"), platform: "android", lang: "fr" });
    await call("acc-b", "follow", { handle: "alex" });
    expect(sent).toMatchObject([
      {
        token: TOKEN("a"),
        platform: "android",
        title: expect.any(String),
        body: expect.stringContaining("Blair demande à te suivre"),
        route: "#/friends",
      },
    ]);
    await call("acc-b", "pushToken", { token: TOKEN("b"), platform: "ios", lang: "en" });
    await call("acc-a", "answer", { handle: "blair", accept: true });
    expect(sent[1]).toMatchObject({ platform: "ios", body: expect.stringMatching(/Alex (accepted|said yes)/) });
  });

  it("puts what's waiting on the app icon, unless the lifter turned the number off on that phone", async () => {
    await call("acc-a", "pushToken", { token: TOKEN("a"), platform: "android", lang: "en" });
    await call("acc-a", "pushToken", { token: TOKEN("i"), platform: "ios", lang: "en", badge: false });
    await call("acc-b", "follow", { handle: "alex" });
    // The follow request is waiting: the same count as the Friends tab's red number.
    expect(sent.find((m) => m.token === TOKEN("a"))?.badge).toBe(1);
    expect(sent.find((m) => m.token === TOKEN("i"))).not.toHaveProperty("badge");
    await call("acc-c", "join", { handle: "casey", name: "Casey", agree: true });
    sent = [];
    await call("acc-c", "follow", { handle: "alex" });
    // Always the Friends tab's own count (`me`: unread activity plus follow requests).
    const me = (await call("acc-a", "me")).body as { unread: number; requests: number };
    expect(me.unread + me.requests).toBeGreaterThan(1);
    expect(sent.find((m) => m.token === TOKEN("a"))?.badge).toBe(me.unread + me.requests);
  });

  it("leaves likes off until the lifter turns them on, and respects every switch", async () => {
    await call("acc-a", "pushToken", { token: TOKEN("a"), platform: "android", lang: "en" });
    await call("acc-a", "update", { open: true });
    await call("acc-b", "follow", { handle: "alex" });
    const id = (
      await call("acc-a", "post", {
        workoutId: "s1",
        at: NOW - 3_600_000,
        body: {
          seconds: 3000,
          sets: 12,
          volume: 4200,
          prs: 0,
          muscles: ["chest"],
          exercises: [{ id: "bench-press", name: "Bench", sets: 4, w: 100, r: 5 }],
        },
      })
    ).body.id as string;
    sent = [];
    await call("acc-b", "like", { id });
    expect(sent).toEqual([]);
    await call("acc-b", "comment", { id, text: "Strong!" });
    expect(sent.map((m) => m.body)).toEqual([expect.stringMatching(/Blair (commented|left a comment): .Strong!/)]);
    await call("acc-a", "update", { push: { comments: false, likes: true } });
    sent = [];
    await call("acc-b", "comment", { id, text: "Again" });
    await call("acc-b", "like", { id, on: false });
    await call("acc-b", "like", { id });
    expect(sent.map((m) => m.kind)).toEqual(["like"]);
  });

  it("opens a sent workout straight to its preview", async () => {
    await call("acc-a", "follow", { handle: "blair" });
    await call("acc-b", "answer", { handle: "alex", accept: true });
    await call("acc-b", "follow", { handle: "alex" });
    await call("acc-a", "answer", { handle: "blair", accept: true });
    await call("acc-b", "pushToken", { token: TOKEN("b"), platform: "ios", lang: "en" });
    sent = [];
    const code = `r1~${Buffer.from("Leg day").toString("base64url")}~back-squat.4`;
    await call("acc-a", "send", { handle: "blair", code });
    expect(sent).toMatchObject([{ body: expect.stringMatching(/Alex (sent you|shared) a workout: Leg day/), route: `#/routine/${code}` }]);
  });

  it("forgets dead tokens, keeps the newest few, and drops them on sign-out", async () => {
    await call("acc-a", "pushToken", { token: "tok-dead-aaaaaaaaaaaaaaaaaaaaaaaaaa", platform: "android", lang: "en" });
    await call("acc-b", "follow", { handle: "alex" });
    expect(await query("SELECT * FROM push_tokens")).toEqual([]);
    for (let i = 0; i < MAX_TOKENS + 2; i++)
      await handle("acc-a", { op: "pushToken", token: TOKEN(`p${i}`), platform: "android", lang: "en" }, NOW + i);
    expect(await query("SELECT * FROM push_tokens WHERE account_id = 'acc-a'")).toHaveLength(MAX_TOKENS);
    await call("acc-a", "pushOff", { token: TOKEN(`p${MAX_TOKENS + 1}`) });
    expect(await query("SELECT * FROM push_tokens WHERE account_id = 'acc-a'")).toHaveLength(MAX_TOKENS - 1);
    expect((await call("acc-a", "pushToken", { token: "short", platform: "android" })).body.error).toBe("token");
  });

  it("logs where a push stopped, without ids or tokens", async () => {
    const info = vi.spyOn(console, "info").mockImplementation(() => {});
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    try {
      await call("acc-b", "follow", { handle: "alex" });
      expect(info).toHaveBeenCalledWith("push request: recipient has no registered phone");
      setPushSender(async () => "error");
      await call("acc-a", "pushToken", { token: TOKEN("a"), platform: "android", lang: "en" });
      await call("acc-b", "unfollow", { handle: "alex" });
      await call("acc-b", "follow", { handle: "alex" });
      expect(warn).toHaveBeenCalledWith("push request to android: error");
      const logged = [...info.mock.calls, ...warn.mock.calls].flat().join(" ");
      expect(logged).not.toMatch(/tok-|acc-/);
    } finally {
      info.mockRestore();
      warn.mockRestore();
    }
  });

  it("stays off until the keys are set", () => {
    expect(pushConfigured({})).toEqual({ fcm: false, apns: false });
    expect(pushConfigured({ FCM_SERVICE_ACCOUNT_JSON: "{}", APNS_KEY_P8: "k", APNS_KEY_ID: "i", APNS_TEAM_ID: "t" })).toEqual({
      fcm: true,
      apns: true,
    });
  });
});

describe("bells (Friends gap list 3)", () => {
  const postAs = (who: string, id: string, prs = 0, audience?: string) =>
    call(who, "post", {
      workoutId: id,
      at: NOW - 3_600_000,
      ...(audience ? { audience } : {}),
      body: { seconds: 3000, sets: 12, volume: 4200, prs, muscles: ["chest"], exercises: [{ id: "bench-press", sets: 4, w: 100, r: 5 }] },
    });
  const follows = async () => {
    await call("acc-a", "follow", { handle: "blair" });
    await call("acc-b", "answer", { handle: "alex", accept: true });
  };
  const bell = (on = true) => call("acc-a", "bell", { handle: "blair", on });

  it("is only for someone the lifter follows, and shows on their profile", async () => {
    expect((await bell()).body.error).toBe("followFirst");
    await follows();
    expect((await bell()).body.person).toMatchObject({ bell: true });
    expect((await bell(false)).body.person).toMatchObject({ bell: false });
  });

  it("pushes each post, says when it holds a new best, and opens the poster's profile", async () => {
    await follows();
    await bell();
    await call("acc-a", "pushToken", { token: TOKEN("a"), platform: "android", lang: "en" });
    sent = [];
    await postAs("acc-b", "s1");
    await postAs("acc-b", "s2", 2);
    expect(sent.map((m) => [m.kind, m.body, m.route])).toEqual([
      ["posted", expect.stringMatching(/^Blair just (posted|finished) a workout\.?$/), "#/person/blair"],
      ["best", expect.stringContaining("Blair just set a new best"), "#/person/blair"],
    ]);
    // The same workout posted again is one post, so no second push.
    await postAs("acc-b", "s2", 2);
    expect(sent).toHaveLength(2);
  });

  it("respects the post's audience, mutes, the switch, and goes when the follow does", async () => {
    await follows();
    await bell();
    await call("acc-a", "pushToken", { token: TOKEN("a"), platform: "android", lang: "en" });
    sent = [];
    await postAs("acc-b", "me1", 0, "me");
    await postAs("acc-b", "fr1", 0, "friends"); // alex follows blair, but blair doesn't follow back
    expect(sent).toEqual([]);
    await call("acc-a", "mute", { handle: "blair" });
    await postAs("acc-b", "m1");
    expect(sent).toEqual([]);
    await call("acc-a", "mute", { handle: "blair", on: false });
    await call("acc-a", "update", { push: { posts: false } });
    await postAs("acc-b", "m2");
    expect(sent).toEqual([]);
    await call("acc-a", "update", { push: { posts: true } });
    await call("acc-a", "unfollow", { handle: "blair" });
    expect(await query("SELECT * FROM bells")).toEqual([]);
  });

  it("goes with a block and with leaving Friends", async () => {
    await follows();
    await bell();
    await call("acc-b", "block", { handle: "alex" });
    expect(await query("SELECT * FROM bells")).toEqual([]);
    await call("acc-b", "unblock", { handle: "alex" });
    await follows();
    await bell();
    await call("acc-b", "leave");
    expect(await query("SELECT * FROM bells")).toEqual([]);
  });
});
