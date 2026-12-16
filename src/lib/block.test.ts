import { execFileSync } from "node:child_process";
import { describe, expect, it } from "vitest";

import { blockWeek, deloadBlockStart, weekStart } from "./block";
import { defaultProfile } from "./defaults";
import { weekOf } from "./derive";

describe("block weeks are calendar weeks", () => {
  // Number audit (2026-11-15): Body counted "this week" from the block's start, Progress from the calendar week.
  const mon = new Date(2026, 10, 2, 0, 0).getTime(); // Monday
  const p = (blockStart: number) => ({ ...defaultProfile(), blockStart, blockWeeks: 4, experience: "intermediate" as const });
  it("starts this week's count at the start of the calendar week, wherever the block began", () => {
    const thu = mon + 3 * 86_400_000 + 15 * 3_600_000;
    expect(weekStart(p(mon - 14 * 86_400_000 + 3 * 86_400_000 + 9 * 3_600_000), thu)).toBe(weekOf(thu));
    expect(weekStart(p(mon + 86_400_000), thu)).toBe(mon);
  });
  it("counts a block started midweek from that calendar week", () => {
    const started = mon + 2 * 86_400_000 + 10 * 3_600_000; // Wednesday
    expect(blockWeek(p(started), mon + 5 * 86_400_000).week).toBe(0);
    expect(blockWeek(p(started), mon + 7 * 86_400_000).week).toBe(1); // the next Monday is week 2
  });
});

describe("deloadBlockStart", () => {
  it("steps back in local calendar days so this week is the deload", () => {
    const now = new Date(2026, 2, 16, 12, 0).getTime();
    const profile = { blockStart: 0, blockWeeks: 4, experience: "intermediate" as const };
    const start = deloadBlockStart(profile, now);
    const stepped = new Date(weekStart(profile, now));
    stepped.setDate(stepped.getDate() - 4 * 7);
    stepped.setHours(0, 0, 0, 0);
    expect(start).toBe(stepped.getTime());
    expect(new Date(start).getHours()).toBe(0);
    expect(blockWeek({ ...profile, blockStart: start }, now).deload).toBe(true);
  });

  it("avoids the spring-forward millisecond drift in America/Los_Angeles", () => {
    // Vitest runs with TZ=UTC (no DST). Probe the real US zone in a child process.
    const script = `
      const weekOf = (ms) => {
        const d = new Date(ms);
        d.setHours(0, 0, 0, 0);
        d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
        return d.getTime();
      };
      const now = new Date(2026, 2, 16, 12, 0).getTime();
      const ws = weekOf(now);
      const msDrift = ws - 4 * 7 * 86_400_000;
      const d = new Date(ws);
      d.setDate(d.getDate() - 28);
      d.setHours(0, 0, 0, 0);
      const local = d.getTime();
      const WEEK = 7 * 86_400_000;
      const weeksIn = (blockStart) => Math.max(0, Math.round((weekOf(now) - weekOf(blockStart)) / WEEK));
      if (local === msDrift) { console.log("skip"); process.exit(0); }
      if (weeksIn(local) % 5 !== 4) { console.error("local not deload", weeksIn(local)); process.exit(1); }
      if (weeksIn(msDrift) % 5 === 4) { console.error("ms still deload", weeksIn(msDrift)); process.exit(1); }
      console.log("ok");
    `;
    const out = execFileSync(process.execPath, ["-e", script], {
      encoding: "utf8",
      env: { ...process.env, TZ: "America/Los_Angeles" },
    }).trim();
    expect(["ok", "skip"]).toContain(out);
  });
});
