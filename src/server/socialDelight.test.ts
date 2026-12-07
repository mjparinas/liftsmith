import { beforeEach, describe, expect, it, vi } from "vitest";

import { query, resetDb, run } from "./db";
import { notify } from "./push";
import { CHECKIN_FOR, friendsWaiting, handle } from "./social";

// The Friends delight pass (docs/decisions/friends.md): one-tap check-in replies, Follow back in Activity, and the
// "trained your workout" line for whoever shared the routine.
vi.mock("./push", async (real) => ({ ...(await real<typeof import("./push")>()), notify: vi.fn(async () => undefined) }));
const pushed = vi.mocked(notify);

const NOW = 1_800_000_000_000;
const DAY = 86_400_000;

const call = (who: string, op: string, b: Record<string, unknown> = {}, now = NOW) => handle(who, { op, ...b }, now);
const join = (who: string, h: string) => call(who, "join", { handle: h, name: h.charAt(0).toUpperCase() + h.slice(1), agree: true });
const follow = async (a: string, b: string, bHandle: string, aHandle: string) => {
  await call(a, "follow", { handle: bHandle });
  await call(b, "answer", { handle: aHandle, accept: true });
};
const mutual = async (a: string, ah: string, b: string, bh: string) => {
  await follow(a, b, bh, ah);
  await follow(b, a, ah, bh);
};
const born = (who: string, year: number) =>
  run("INSERT INTO sync_records (account_id, key, body, updated_at) VALUES (?, 'profile', ?, ?)", [
    who,
    JSON.stringify({ birthYear: year }),
    NOW,
  ]);
type Item = { kind: string; handle: string; text?: string; followBack?: boolean };
const activity = async (who: string, now = NOW + 10) => (await call(who, "activity", {}, now)).body.items as Item[];
const checkinFor = async (who: string, now = NOW + 1) => {
  const list = (await call(who, "checkins", {}, now)).body.checkins as { id: string; replied?: string }[];
  return list[0];
};

beforeEach(async () => {
  await resetDb();
  pushed.mockClear();
  await join("acc-a", "alex");
  await join("acc-b", "blair");
  await join("acc-c", "casey");
  await mutual("acc-a", "alex", "acc-b", "blair");
});

describe("check-in replies", () => {
  it("reaches the friend who checked in as a push and one Activity line, once", async () => {
    await call("acc-a", "checkIn", { handles: ["blair"] });
    const c = await checkinFor("acc-b");
    pushed.mockClear();
    const r = await call("acc-b", "checkinReply", { id: c!.id, reply: "omw" }, NOW + 2);
    expect(r.body).toMatchObject({ replied: "omw" });
    expect(pushed).toHaveBeenCalledWith("acc-a", "acc-b", "checkinOmw");
    expect((await activity("acc-a")).filter((i) => i.kind === "checkinReply")).toEqual([
      expect.objectContaining({ handle: "blair", text: "omw" }),
    ]);
    // The toast remembers it on every device, and a second answer is refused.
    expect((await checkinFor("acc-b", NOW + 3))?.replied).toBe("omw");
    expect((await call("acc-b", "checkinReply", { id: c!.id, reply: "go" }, NOW + 4)).body).toMatchObject({ error: "replied" });
  });

  it("counts toward the Friends red count until Activity is read", async () => {
    await call("acc-a", "checkIn", { handles: ["blair"] });
    await call("acc-a", "activity", {}, NOW + 1);
    const before = await friendsWaiting("acc-a");
    const c = await checkinFor("acc-b");
    await call("acc-b", "checkinReply", { id: c!.id, reply: "go" }, NOW + 2);
    expect(await friendsWaiting("acc-a")).toBe(before + 1);
  });

  it("takes only the fixed replies, only for the lifter it reached and while it's fresh", async () => {
    await call("acc-a", "checkIn", { handles: ["blair"] });
    const c = await checkinFor("acc-b");
    expect((await call("acc-b", "checkinReply", { id: c!.id, reply: "see you <b>" })).code).toBe(400);
    expect((await call("acc-c", "checkinReply", { id: c!.id, reply: "go" })).code).toBe(404);
    expect((await call("acc-b", "checkinReply", { id: c!.id, reply: "go" }, NOW + CHECKIN_FOR + 1)).code).toBe(404);
  });

  it("is only between mutual friends", async () => {
    await call("acc-a", "checkIn", { handles: ["blair"] });
    const c = await checkinFor("acc-b");
    await call("acc-b", "unfollow", { handle: "alex" });
    expect((await call("acc-b", "checkinReply", { id: c!.id, reply: "go" })).body).toMatchObject({ error: "notFriends" });
  });

  it("never involves anyone under 18", async () => {
    await call("acc-a", "checkIn", { handles: ["blair"] });
    const c = await checkinFor("acc-b");
    await born("acc-a", new Date(NOW).getFullYear() - 16);
    expect((await call("acc-b", "checkinReply", { id: c!.id, reply: "go" })).code).toBe(403);
    expect(pushed).not.toHaveBeenCalledWith("acc-a", "acc-b", expect.stringMatching(/^checkin/));
    await resetDb();
    await join("acc-a", "alex");
    await join("acc-b", "blair");
    await mutual("acc-a", "alex", "acc-b", "blair");
    await call("acc-a", "checkIn", { handles: ["blair"] });
    const d = await checkinFor("acc-b");
    await born("acc-b", new Date(NOW).getFullYear() - 15);
    expect((await call("acc-b", "checkinReply", { id: d!.id, reply: "go" })).body).toMatchObject({ error: "minor" });
  });

  it("never reaches a teen: no check-ins in their list, and no reply from a teen", async () => {
    await call("acc-a", "checkIn", { handles: ["blair"] });
    const c = await checkinFor("acc-b");
    expect(c).toBeTruthy();
    // A check-in sent before the lifter's age was known stays off their list once it is.
    await born("acc-b", new Date(NOW).getFullYear() - 16);
    expect((await call("acc-b", "checkins", {}, NOW + 1)).body).toEqual({ checkins: [] });
    expect((await call("acc-b", "checkinReply", { id: c!.id, reply: "go" })).body).toMatchObject({ error: "minor" });
    expect(await query("SELECT * FROM checkin_replies")).toEqual([]);
  });

  it("is rate-limited through the database and goes with the account", async () => {
    for (let i = 0; i < 31; i++)
      await run(
        "INSERT INTO friend_checkins (id, from_id, to_id, gym, focus, created_at, dismissed) VALUES (?, 'acc-a', 'acc-b', '', '', ?, 0)",
        [`k${i}`, NOW],
      );
    for (let i = 0; i < 30; i++) expect((await call("acc-b", "checkinReply", { id: `k${i}`, reply: "go" }, NOW + i)).code).toBe(200);
    expect((await call("acc-b", "checkinReply", { id: "k30", reply: "go" }, NOW + 40)).code).toBe(429);
    await call("acc-b", "leave");
    expect(await query("SELECT * FROM checkin_replies WHERE from_id = 'acc-b'")).toEqual([]);
  });
});

describe("Follow back in Activity", () => {
  it("is offered on a new follower's row until the lifter follows them", async () => {
    await call("acc-c", "follow", { handle: "alex" }, NOW + 1);
    expect((await activity("acc-a")).find((i) => i.handle === "casey")?.kind).toBe("request");
    await call("acc-a", "answer", { handle: "casey", accept: true }, NOW + 1);
    const row = (await activity("acc-a")).find((i) => i.kind === "follow" && i.handle === "casey");
    expect(row?.followBack).toBe(true);
    // Someone already followed back gets no button.
    expect((await activity("acc-a")).find((i) => i.kind === "follow" && i.handle === "blair")?.followBack).toBeUndefined();
    await call("acc-a", "follow", { handle: "casey" }, NOW + 2);
    expect((await activity("acc-a")).find((i) => i.kind === "follow" && i.handle === "casey")?.followBack).toBeUndefined();
  });
});

describe("credit for a shared workout", () => {
  const code = `r1~${Buffer.from("Push day").toString("base64url")}~bench-press.3`;
  const trained = async (who: string) => (await activity(who, NOW + 3 * DAY)).filter((i) => i.kind === "trained");

  it("says who sent a routine code", async () => {
    expect((await call("acc-a", "send", { handle: "blair", code })).code).toBe(200);
    expect((await call("acc-b", "sentBy", { code })).body).toMatchObject({ from: { handle: "alex" } });
    expect((await call("acc-c", "sentBy", { code })).body).toMatchObject({ from: null });
  });

  it("never tells a teen who gave them a routine", async () => {
    await call("acc-a", "send", { handle: "blair", code });
    await born("acc-b", new Date(NOW).getFullYear() - 16);
    expect((await call("acc-b", "sentBy", { code })).body).toEqual({ from: null });
  });

  it("gives no credit when the giver is under 18", async () => {
    await born("acc-a", new Date(NOW).getFullYear() - 16);
    expect((await call("acc-b", "trainedGift", { handle: "alex", routine: "r-1" })).body).toMatchObject({ credited: false });
    expect(await trained("acc-a")).toEqual([]);
  });

  it("gives the giver one Activity line per routine a day", async () => {
    expect((await call("acc-b", "trainedGift", { handle: "alex", routine: "r-1" }, NOW)).body).toMatchObject({ credited: true });
    expect((await call("acc-b", "trainedGift", { handle: "alex", routine: "r-1" }, NOW + 60_000)).body).toMatchObject({ credited: false });
    expect((await call("acc-b", "trainedGift", { handle: "alex", routine: "r-1" }, NOW + DAY)).body).toMatchObject({ credited: true });
    expect(await trained("acc-a")).toEqual([expect.objectContaining({ handle: "blair" }), expect.objectContaining({ handle: "blair" })]);
  });

  it("is only between mutual friends, and never for anyone under 18", async () => {
    expect((await call("acc-c", "trainedGift", { handle: "alex", routine: "r-1" })).code).toBe(403);
    expect((await call("acc-b", "trainedGift", { handle: "alex", routine: "bad routine!" })).code).toBe(400);
    await born("acc-b", new Date(NOW).getFullYear() - 16);
    expect((await call("acc-b", "trainedGift", { handle: "alex", routine: "r-1" })).body).toMatchObject({ credited: false });
    expect(await trained("acc-a")).toEqual([]);
  });

  it("is rate-limited and goes with the account", async () => {
    for (let i = 0; i < 20; i++)
      expect((await call("acc-b", "trainedGift", { handle: "alex", routine: `r-${i}` }, NOW + i)).code).toBe(200);
    expect((await call("acc-b", "trainedGift", { handle: "alex", routine: "r-99" }, NOW + 30)).code).toBe(429);
    await call("acc-a", "leave");
    expect(await query("SELECT * FROM routine_credits WHERE to_id = 'acc-a'")).toEqual([]);
  });
});
