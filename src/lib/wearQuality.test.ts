import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

// Google Play Wear OS quality (WO-V8 scrollbar, WO-V10 tile preview, WO-G2 listing surfaces).
const wear = join(process.cwd(), "android/wear/src/main");

describe("Wear OS Play quality", () => {
  it("shows a vertical scrollbar on the workout ScrollView (WO-V8)", () => {
    const layout = readFileSync(join(wear, "res/layout/activity_workout.xml"), "utf8");
    expect(layout).toMatch(/android:scrollbars="vertical"/);
    expect(layout).not.toMatch(/android:scrollbars="none"/);
    expect(layout).toMatch(/android:fadeScrollbars="false"/);
  });

  it("declares the Today tile with a preview resource (WO-V10)", () => {
    const manifest = readFileSync(join(wear, "AndroidManifest.xml"), "utf8");
    expect(manifest).toMatch(/\.TodayTileService/);
    expect(manifest).toMatch(/androidx\.wear\.tiles\.action\.BIND_TILE_PROVIDER/);
    expect(manifest).toMatch(/androidx\.wear\.tiles\.PREVIEW/);
    expect(manifest).toMatch(/@drawable\/tile_preview/);
    expect(manifest).toMatch(/\.TodayComplicationService/);
  });

  it("keeps the tile preview out of resource shrinking", () => {
    const keep = readFileSync(join(wear, "res/raw/keep.xml"), "utf8");
    expect(keep).toMatch(/@drawable\/tile_preview/);
  });
});
