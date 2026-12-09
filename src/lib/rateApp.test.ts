import { describe, expect, it } from "vitest";

import { DAY, NOW } from "@/test/factories";

import {
  isHappyRatingMoment,
  RATING_COOL_DAYS,
  shouldAskRating,
  trialLapsedRecently,
  type RatingMoment,
} from "./rateApp";

const happy: RatingMoment = {
  workouts: 5,
  firstAt: NOW - 10 * DAY,
  prs: 1,
  levelUp: false,
  badges: 0,
  lastAsked: null,
  coolAt: null,
  trialLapsed: false,
  now: NOW,
};

describe("shouldAskRating", () => {
  it("asks after a new best once the lifter is a week and three workouts in", () => {
    expect(shouldAskRating(happy)).toBe(true);
  });

  it("a level-up or a badge is a happy moment too", () => {
    expect(shouldAskRating({ ...happy, prs: 0, levelUp: true })).toBe(true);
    expect(shouldAskRating({ ...happy, prs: 0, badges: 2 })).toBe(true);
  });

  it("asks after a weekly goal, earn-back, season tier, season challenge, workout milestone or challenge day", () => {
    expect(shouldAskRating({ ...happy, prs: 0, goalMet: true })).toBe(true);
    expect(shouldAskRating({ ...happy, prs: 0, earnedBack: true })).toBe(true);
    expect(shouldAskRating({ ...happy, prs: 0, seasonTierUp: true })).toBe(true);
    expect(shouldAskRating({ ...happy, prs: 0, seasonChallenge: true })).toBe(true);
    expect(shouldAskRating({ ...happy, prs: 0, workoutMilestone: true })).toBe(true);
    expect(shouldAskRating({ ...happy, prs: 0, challengeMilestone: true })).toBe(true);
  });

  it("never on an ordinary workout", () => {
    expect(shouldAskRating({ ...happy, prs: 0 })).toBe(false);
    expect(isHappyRatingMoment({ prs: 0, levelUp: false, badges: 0 })).toBe(false);
  });

  it("not before three workouts or before a week has passed", () => {
    expect(shouldAskRating({ ...happy, workouts: 2 })).toBe(false);
    expect(shouldAskRating({ ...happy, firstAt: NOW - 6 * DAY })).toBe(false);
  });

  it("at most once every 90 days", () => {
    expect(shouldAskRating({ ...happy, lastAsked: NOW - 89 * DAY })).toBe(false);
    expect(shouldAskRating({ ...happy, lastAsked: NOW - 90 * DAY })).toBe(true);
  });

  it("skips while a cool-off from a bad moment is still running", () => {
    expect(shouldAskRating({ ...happy, coolAt: NOW - (RATING_COOL_DAYS - 1) * DAY })).toBe(false);
    expect(shouldAskRating({ ...happy, coolAt: NOW - RATING_COOL_DAYS * DAY })).toBe(true);
  });

  it("skips when a trial just lapsed", () => {
    expect(shouldAskRating({ ...happy, trialLapsed: true })).toBe(false);
  });
});

describe("trialLapsedRecently", () => {
  it("is true for a store plan that ended inside the cool-off window", () => {
    expect(trialLapsedRecently(NOW, { state: "free", since: NOW - 3 * DAY }, null)).toBe(true);
    expect(trialLapsedRecently(NOW, { state: "free", since: NOW - RATING_COOL_DAYS * DAY }, null)).toBe(false);
    expect(trialLapsedRecently(NOW, { state: "pro" }, null)).toBe(false);
  });

  it("is true for a profile trial that ended recently and never subscribed", () => {
    expect(
      trialLapsedRecently(NOW, null, { startedAt: NOW - 20 * DAY, days: 14, subscribed: false }),
    ).toBe(true);
    expect(
      trialLapsedRecently(NOW, null, { startedAt: NOW - 20 * DAY, days: 14, subscribed: true }),
    ).toBe(false);
    expect(trialLapsedRecently(NOW, null, { startedAt: NOW - 5 * DAY, days: 14 })).toBe(false);
  });
});
