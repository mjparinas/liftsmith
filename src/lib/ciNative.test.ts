import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { needsNativeBuild } from "../../scripts/ci-native.mjs";

const version = (from: string, to: string) => `-"version": "${from}",\n+"version": "${to}",`;
const marketing = (from: string, to: string) => `-				MARKETING_VERSION = ${from};\n+				MARKETING_VERSION = ${to};`;

const bump = [
  { path: "package.json", diff: version("0.56.0", "0.57.0") },
  { path: "package-lock.json", diff: `${version("0.56.0", "0.57.0")}\n${version("0.56.0", "0.57.0")}` },
  { path: "ios/App/App.xcodeproj/project.pbxproj", diff: marketing("0.56.0", "0.57.0") },
  { path: "src/lib/appNews.ts", diff: "-old\n+new" },
];

describe("CI native builds", () => {
  it("skips Android and iOS when the only native-looking diff is the version bump", () => {
    expect(needsNativeBuild(bump).needed).toBe(false);
    expect(needsNativeBuild(bump).notice).toMatch(/version number/);
  });

  it("skips them when nothing native changed", () => {
    const decision = needsNativeBuild([{ path: "src/lib/game.ts", diff: "-a\n+b" }]);
    expect(decision.needed).toBe(false);
    expect(decision.notice).toMatch(/No native/);
  });

  it("builds both when a dependency, native file, or Capacitor config changes", () => {
    expect(needsNativeBuild([...bump, { path: "android/app/src/main/AndroidManifest.xml", diff: "-a\n+b" }]).needed).toBe(true);
    expect(needsNativeBuild([{ path: "ios/App/App/AppDelegate.swift", diff: "-a\n+b" }]).needed).toBe(true);
    expect(needsNativeBuild([{ path: "capacitor.config.ts", diff: "-a\n+b" }]).needed).toBe(true);
    expect(needsNativeBuild([{ path: "scripts/native-web.mjs", diff: "-a\n+b" }]).needed).toBe(true);
    expect(needsNativeBuild([{ path: ".github/workflows/ci.yml", diff: "-a\n+b" }]).needed).toBe(true);
    expect(needsNativeBuild([{ path: ".github/actions/setup/action.yml", diff: "-a\n+b" }]).needed).toBe(true);
  });

  it("builds both when the version files change more than the version", () => {
    expect(
      needsNativeBuild([{ path: "package.json", diff: `${version("0.56.0", "0.57.0")}\n-"react": "19.3.1",\n+"react": "19.3.2",` }]).needed,
    ).toBe(true);
    expect(
      needsNativeBuild([
        {
          path: "package-lock.json",
          diff: `${version("1.2.3", "1.2.4")}\n-      "resolved": "https://example/a.tgz",\n+      "resolved": "https://example/b.tgz",`,
        },
      ]).needed,
    ).toBe(true);
    expect(
      needsNativeBuild([
        {
          path: "ios/App/App.xcodeproj/project.pbxproj",
          diff: `${marketing("0.56.0", "0.57.0")}\n-\t\t\t\tPRODUCT_BUNDLE_IDENTIFIER = com.example.app;\n+\t\t\t\tPRODUCT_BUNDLE_IDENTIFIER = com.example.renamed;`,
        },
      ]).needed,
    ).toBe(true);
  });

  it("does not run the suite on a push to main, and the promotion pull request does not stamp an untested tree", () => {
    const yml = readFileSync(join(__dirname, "../../.github/workflows/ci.yml"), "utf8");
    expect(yml).toMatch(/push:\n\s+branches: \[staging\]/);
    expect(yml).not.toContain("branches: [main, staging]");
    expect(yml).toContain('BASE_REF" = main ] && [ "$HEAD_REF" = staging ]');
    expect(yml).toContain("stamp=false");
    expect(yml).toContain("scripts/ci-native.mjs");
    expect(yml).toContain("needs.changes.outputs.stamp != 'false'");
  });

  it("fails CI passed when a needed job is abandoned (no runner), not only failure or cancelled", () => {
    const yml = readFileSync(join(__dirname, "../../.github/workflows/ci.yml"), "utf8");
    expect(yml).toContain("contains(needs.*.result, 'abandoned')");
    expect(yml).toContain("contains(needs.*.result, 'failure')");
    expect(yml).toContain("contains(needs.*.result, 'cancelled')");
  });
});
