import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { RELEASES } from "./appNews";
import { PLAY_NOTES_MAX_LENGTH, releaseNotesForVersion } from "./playNotes";

const pkg = JSON.parse(readFileSync(join(process.cwd(), "package.json"), "utf8")) as { version: string };

describe("releaseNotesForVersion", () => {
  it("uses the What's new headline for the uploaded version", () => {
    expect(releaseNotesForVersion(RELEASES, pkg.version)).toBe(RELEASES[0]!.headline);
  });

  it("fails when a version has no release", () => {
    expect(() => releaseNotesForVersion(RELEASES, "9.9.9")).toThrow("No What's new release found");
  });

  it("keeps notes within Google Play's limit", () => {
    expect(releaseNotesForVersion(RELEASES, RELEASES[0]!.version).length).toBeLessThanOrEqual(PLAY_NOTES_MAX_LENGTH);
    expect(() =>
      releaseNotesForVersion(
        [{ version: "1.0.0", day: "2026-12-01", headline: "x".repeat(PLAY_NOTES_MAX_LENGTH + 1), changes: [] }],
        "1.0.0",
      ),
    ).toThrow("exceed");
  });
});
