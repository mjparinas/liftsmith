import { describe, expect, it } from "vitest";

import { becameMutual, invitePips, mutualPerks, NEWEST_START, replyLine, stepNewest, upFromLast } from "./friendsDelight";
import type { TeamSessionState, TeamSet } from "./teamSession";

describe("friends now", () => {
  it("names only what applies: check-ins and crew sessions are adults only", () => {
    expect(mutualPerks(false)).toEqual(["dlf.mutual.send", "dlf.mutual.challenge", "dlf.mutual.checkin", "dlf.mutual.crew"]);
    expect(mutualPerks(true)).toEqual(["dlf.mutual.send", "dlf.mutual.challenge"]);
  });

  it("is only the follow that made two people mutual", () => {
    expect(becameMutual({ relation: "none", followsYou: true }, { relation: "following", followsYou: true })).toBe(true);
    // A request waiting, a one-way follow, or someone already followed isn't new.
    expect(becameMutual({ relation: "none", followsYou: true }, { relation: "requested", followsYou: true })).toBe(false);
    expect(becameMutual({ relation: "none", followsYou: false }, { relation: "following", followsYou: false })).toBe(false);
    expect(becameMutual({ relation: "following", followsYou: true }, { relation: "following", followsYou: true })).toBe(false);
  });
});

describe("check-in reply lines", () => {
  it("knows the fixed replies and nothing else", () => {
    expect(replyLine("omw")).toBe("dlf.act.omw");
    expect(replyLine("next")).toBe("dlf.act.next");
    expect(replyLine("hi")).toBeNull();
    expect(replyLine(undefined)).toBeNull();
  });
});

describe("invite pips", () => {
  it("fill as the friend trains and glow one workout away", () => {
    expect(invitePips(0, 3)).toEqual({ filled: [false, false, false], close: false });
    expect(invitePips(2, 3)).toEqual({ filled: [true, true, false], close: true });
    expect(invitePips(5, 3)).toEqual({ filled: [true, true, true], close: false });
    expect(invitePips(-1, 0)).toEqual({ filled: [], close: false });
  });
});

describe("team tablet: up from last time", () => {
  const st = (sets: TeamSessionState["sets"], last: TeamSessionState["last"]) => ({ sets, last });
  const set = (athlete: string, exercise: string, weight: number, reps = 5): TeamSet => ({
    id: `${athlete}-${exercise}-${weight}`,
    athlete,
    exercise,
    weight,
    reps,
    target: 5,
    at: 0,
  });

  it("is a yes only when a working set beat their own last weight", () => {
    const last = { ana: { squat: { weight: 60, reps: 5 } } };
    expect(upFromLast(st([set("ana", "squat", 62.5)], last), "ana")).toBe(true);
    expect(upFromLast(st([set("ana", "squat", 60)], last), "ana")).toBe(false);
    // A missed set, someone else's set, or no last time doesn't count.
    expect(upFromLast(st([set("ana", "squat", 70, 0)], last), "ana")).toBe(false);
    expect(upFromLast(st([set("ben", "squat", 70)], last), "ana")).toBe(false);
    expect(upFromLast(st([set("ana", "bench", 70)], last), "ana")).toBe(false);
  });
});

describe("newest chat bubble", () => {
  it("animates nothing on the first load, then only a message that arrives at the end", () => {
    let s = stepNewest(NEWEST_START, false, null);
    expect(s).toBe(NEWEST_START);
    s = stepNewest(s, true, "m3");
    expect(s.newest).toBeNull();
    // A poll with nothing new (or Show earlier messages, which adds above) leaves it alone.
    expect(stepNewest(s, true, "m3")).toBe(s);
    s = stepNewest(s, true, "m4");
    expect(s.newest).toBe("m4");
  });
});
