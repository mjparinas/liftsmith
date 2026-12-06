// Whether CI's Android and iOS jobs have anything to compile (Melvin, 2026-12-05). A feature bumps
// package.json, package-lock.json and MARKETING_VERSION in the Xcode project, and Release rebuilds both
// store binaries with that version, so those diffs skip the native jobs. A dependency, Capacitor, or any
// other native file still builds both.
import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";

const NATIVE_PATH =
  /^(android\/|ios\/|capacitor\.config\.|scripts\/native-web\.mjs$|package(-lock)?\.json$|\.github\/(workflows\/ci\.yml|actions\/))/;

const VERSION_LINE = /^[+-]\s*"version": "\d+\.\d+\.\d+",?\s*$/;
const MARKETING_LINE = /^[+-]\s*MARKETING_VERSION = \d+\.\d+\.\d+;\s*$/;

/** Changed lines of a unified diff, without the file headers. */
function changedLines(diff) {
  return diff
    .split("\n")
    .filter((line) => (line.startsWith("+") || line.startsWith("-")) && !line.startsWith("+++") && !line.startsWith("---"));
}

/** True when the diff is only the app's version number, which Release applies itself. */
function versionOnly(path, diff) {
  const lines = changedLines(diff);
  if (lines.length === 0) return false;
  if (path === "package.json" || path === "package-lock.json") return lines.every((line) => VERSION_LINE.test(line));
  if (path === "ios/App/App.xcodeproj/project.pbxproj") return lines.every((line) => MARKETING_LINE.test(line));
  return false;
}

/**
 * @param {{ path: string, diff: string }[]} patches files changed since the base, with their diffs
 * @returns {{ needed: boolean, notice: string }}
 */
export function needsNativeBuild(patches) {
  const native = patches.filter((patch) => NATIVE_PATH.test(patch.path));
  if (native.length === 0) {
    return {
      needed: false,
      notice: "No native, Capacitor or dependency changes, so the Android and iOS builds are skipped.",
    };
  }
  if (native.every((patch) => versionOnly(patch.path, patch.diff))) {
    return {
      needed: false,
      notice: "Only the version number changed, so the Android and iOS builds are skipped. Release builds them for the stores.",
    };
  }
  return { needed: true, notice: "" };
}

function main() {
  const base = process.argv[2];
  if (!base) {
    console.error("Usage: node scripts/ci-native.mjs <base-sha>");
    process.exit(1);
  }
  const files = execFileSync("git", ["diff", "--name-only", base, "HEAD"], { encoding: "utf8" })
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
  const patches = files
    .filter((path) => NATIVE_PATH.test(path))
    .map((path) => ({
      path,
      diff: execFileSync("git", ["diff", "-U0", base, "HEAD", "--", path], { encoding: "utf8" }),
    }));
  const decision = needsNativeBuild(patches);
  if (!decision.needed) console.log(`::notice::${decision.notice}`);
  process.exit(decision.needed ? 0 : 2);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
