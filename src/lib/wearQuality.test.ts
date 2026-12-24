import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

// Google Play Wear OS quality. WatchLayoutTest exercises the real view bounds on Android (WO-V16).
const wear = join(process.cwd(), "android/wear/src/main");

describe("Wear OS Play quality", () => {
  it("launches with the centred 48dp launcher icon on black (WO-V15)", () => {
    const manifest = readFileSync(join(wear, "AndroidManifest.xml"), "utf8");
    const styles = readFileSync(join(wear, "res/values/styles.xml"), "utf8");
    const splash = readFileSync(join(wear, "res/drawable/watch_splash.xml"), "utf8");
    const activity = readFileSync(join(wear, "java/com/getliftsmith/app/wear/WorkoutActivity.java"), "utf8");
    expect(manifest).toMatch(/<activity[^>]*\.WorkoutActivity"[^>]*android:theme="@style\/WatchLaunchTheme"/);
    expect(styles).toContain('name="WatchLaunchTheme" parent="Theme.SplashScreen.IconBackground"');
    expect(styles).toContain('name="windowSplashScreenBackground">@android:color/black<');
    expect(styles).toContain('name="windowSplashScreenIconBackgroundColor">@color/bg<');
    expect(styles).toContain('name="windowSplashScreenAnimatedIcon">@drawable/watch_splash<');
    expect(styles).toContain('name="postSplashScreenTheme">@style/WatchTheme<');
    expect(splash).toContain('android:drawable="@mipmap/ic_launcher"');
    expect(splash).toContain('android:width="48dp"');
    expect(splash).toContain('android:height="48dp"');
    expect(splash).toContain('android:gravity="center"');
    expect(activity).toMatch(/SplashScreen\.installSplashScreen\(this\);\s*super\.onCreate/);
  });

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
