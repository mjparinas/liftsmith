import { GOALS, yearChallengeWindow, type YearChallengeGoal } from "../yearChallenge";
import { uid, type Ctx } from "./shared";

// New Year challenge join (yearChallenge.ts, docs/decisions/forged.md).

export interface YearChallengeSlice {
  /** Picks a workout goal for this season; can change goal while the window is open. */
  joinYearChallenge(goal: YearChallengeGoal): boolean;
}

export function yearChallengeSlice(c: Ctx): YearChallengeSlice {
  const { get, commit } = c;
  return {
    joinYearChallenge(goal) {
      if (!(GOALS as readonly number[]).includes(goal)) return false;
      const { seasonYear } = yearChallengeWindow(Date.now());
      commit([{ type: "yearChallengeJoin", id: uid(), at: Date.now(), seasonYear, goal }]);
      return true;
    },
  };
}