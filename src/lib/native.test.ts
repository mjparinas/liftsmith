import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { healthAvailable, readHints, strengthKcal } from "./health";
import { chipText, onSessionAction } from "./sessionNotify";

describe("native wrappers on the web", () => {
  it("estimates strength-training calories at about 5 METs", () => {
    expect(strengthKcal(3600, 80)).toBe(400);
    expect(strengthKcal(1800, 70)).toBe(175);
    expect(strengthKcal(0, 80)).toBe(0);
  });

  it("treats Health as unavailable outside the native shell", async () => {
    expect(await healthAvailable()).toBe(false);
    expect(await readHints()).toEqual({});
  });

  it("returns a harmless unsubscribe when there is no native notification", () => {
    const off = onSessionAction(() => {});
    expect(off).toBeTypeOf("function");
    expect(() => off()).not.toThrow();
  });

  it("keeps the status bar chip short enough to show in full", () => {
    expect(chipText(false, 2, 4)).toBe("2/4");
    expect(chipText(true, 1, 2)).toBe("W1/2");
    // Android shows chip text only when it fits; under 7 characters always does.
    expect(chipText(true, 10, 12).length).toBeLessThan(7);
  });
});

describe("rest time left on the Android Live Update", () => {
  const app = join(__dirname, "../../android/app/src/main");
  const service = readFileSync(join(app, "java/com/getliftsmith/app/WorkoutService.java"), "utf8");

  it("says the time left once, in the text, the chip and a rest bar, with no second clock beside the title", () => {
    // Rest still uses setProgress (ProgressStyle segments are for lifting on Android 16 only).
    const mark = "if (resting) {\n                // The rest bar";
    const resting = service.slice(service.indexOf(mark));
    expect(resting).toContain("b.setProgress(");
    expect(resting).toContain("b.setShortCriticalText(left)");
    // The header chronometer showed the rest time a second time to the right of the title (2026-11-12).
    expect(service).not.toContain("setUsesChronometer(true)");
    expect(resting.slice(0, resting.indexOf("} else if (phase != null)"))).toContain("b.setShowWhen(false)");
    expect(service).toContain("getString(R.string.rest_left_next, left, next)");
    expect(service).toContain("NotificationCompat.ProgressStyle");
  });

  it("says rest is over in the live card itself, not in a second notification", () => {
    expect(service).toContain('putExtra("restDone", true)');
    expect(service).toContain("getString(R.string.rest_over)");
    expect(service).not.toContain("ID_ALERT");
    expect(service).toContain("nm.deleteNotificationChannel(CHANNEL_ALERT);");
    // A set logged from the card starts fresh, without the last rest's "Rest over".
    expect(service).toContain('putExtra("restDone", false)');
    const ios = readFileSync(join(__dirname, "../../ios/App/App/WorkoutSessionPlugin.swift"), "utf8");
    // Stale when rest ends (or the set timer moves to its next phase), so the system redraws it by itself.
    expect(ios).toContain("staleDate: state.nextChange(after: Date())");
    const shared = readFileSync(join(__dirname, "../../ios/App/Shared/WorkoutActivity.swift"), "utf8");
    expect(shared).toContain("let bounds = [restUntil].compactMap { $0 } + (timer ?? []).compactMap { $0.to }");
    const live = readFileSync(join(__dirname, "../../ios/App/LiftsmithWidgets/WorkoutLiveActivity.swift"), "utf8");
    expect(live).toContain('Text("Rest over")');
  });

  it("counts the set timer down on the lock screen and the watches with the app asleep (set-timer.md)", () => {
    const plugin = readFileSync(join(__dirname, "../../android/app/src/main/java/com/getliftsmith/app/WorkoutSessionPlugin.java"), "utf8");
    expect(plugin).toContain('i.putExtra("timer", timer == null ? "[]" : timer.toString());');
    expect(service).toContain('TimerPhases.parse(intent.getStringExtra("timer"))');
    expect(service).toContain("TimerPhases.at(timer, now)");
    // A set logged from the card with the app closed leaves the timer behind.
    expect(service).toContain('.putExtra("timer", "[]")');
    const ios = readFileSync(join(__dirname, "../../ios/App/App/WorkoutSessionPlugin.swift"), "utf8");
    expect(ios).toContain('if let timer = call.getArray("timer"), !timer.isEmpty { s["timer"] = timer }');
    expect(ios).toContain("timerOverAlert(call)");
    const live = readFileSync(join(__dirname, "../../ios/App/LiftsmithWidgets/WorkoutLiveActivity.swift"), "utf8");
    expect(live).toContain("state.phase(at: now)");
    const watch = readFileSync(join(__dirname, "../../ios/App/LiftsmithWatch/WatchState.swift"), "utf8");
    expect(watch).toContain(
      "case title, setLabel, next, plates, restUntil, hr, vibrate, warn, done, total, at, sessionId, motion, motionRest, cue, taken, why, timer",
    );
    // Machine taken (takenSwap.ts): every watch shows the phone's pick and sends "taken"; both phones let it through.
    expect(watch).toContain('taken = (try? c.decode(String.self, forKey: .taken)) ?? ""');
    expect(readFileSync(join(__dirname, "../../ios/App/App/WatchLink.swift"), "utf8")).toContain('a == "taken"');
    expect(readFileSync(join(__dirname, "../../android/app/src/main/java/com/getliftsmith/app/WatchMessages.java"), "utf8")).toContain(
      '"taken".equals(body)',
    );
    expect(readFileSync(join(__dirname, "../../garmin/source/WorkoutDelegate.mc"), "utf8")).toContain('_app.send({ "a" => "taken" });');
    const garmin = readFileSync(join(__dirname, "../../garmin/source/WorkoutState.mc"), "utf8");
    expect(garmin).toContain('var k = data.get("k");');
  });

  it("redraws once a second only while resting, and stops when rest ends or the workout does", () => {
    expect(service).toMatch(/if \(resting\) scheduleTick\(restUntil\);/);
    expect(service).toMatch(/restOver = \(\) -> \{\s+handler\.removeCallbacks\(restTick\);/);
    expect(service.slice(service.indexOf("public void onDestroy()"))).toContain("handler.removeCallbacks(restTick);");
  });

  it("has the time-left text in every language, with both placeholders", () => {
    for (const dir of ["values", "values-es", "values-fr", "values-de", "values-it", "values-ja"]) {
      const xml = readFileSync(join(app, "res", dir, "strings.xml"), "utf8");
      expect(xml, dir).toMatch(/name="rest_left">[^<]*%1\$s/);
      expect(xml, dir).toMatch(/name="rest_left_next">[^<]*%1\$s[^<]*%2\$s/);
    }
  });
});

describe("Log set on the notification with the app closed", () => {
  const java = (f: string) => readFileSync(join(__dirname, "../../android/app/src/main/java/com/getliftsmith/app", f), "utf8");
  const ios = (f: string) => readFileSync(join(__dirname, "../../ios/App/App", f), "utf8");

  it("Android keeps the tap with its time and moves the notification on when no web app can hear it", () => {
    const service = java("WorkoutService.java");
    const tapped = service.slice(service.indexOf("private void tapped("));
    expect(tapped).toMatch(
      /if \(WorkoutSessionPlugin\.isLive\(\)\) \{\s+sendBroadcast\([^;]*putExtra\(EXTRA_DATA, data\)\.putExtra\("at", at\)\s*\);\s+return;/,
    );
    expect(tapped).toContain("WorkoutTaps.add(this, action, data, at);");
    expect(tapped).toContain("ahead.optJSONObject(aheadAt)");
    expect(tapped).toContain('putExtra("restUntil", rest > 0 ? at + rest * 1000L : 0L)');
    // A fresh update from the app starts the look-ahead again.
    expect(service).toMatch(/ahead = WorkoutTaps\.parse\(intent\.getStringExtra\("ahead"\)\);\s+aheadAt = 0;/);
  });

  it("Android hands kept taps to the web app on load and on resume, and watch taps go the same way", () => {
    const plugin = java("WorkoutSessionPlugin.java");
    // load() and handleOnResume both drain through deliverKeptTaps (warm resume never re-runs load).
    expect(plugin).toMatch(
      /private void deliverKeptTaps\(\)[\s\S]*?WorkoutTaps\.drain\(getContext\(\)\)[\s\S]*?notifyListeners\("action", data, true\);/,
    );
    expect(plugin).toMatch(/deliverKeptTaps\(\);\s*current = this;/);
    expect(plugin).toMatch(/handleOnResume\(\)[\s\S]*?foreground = true;[\s\S]*?deliverKeptTaps\(\);/);
    // Foreground-only isLive (like iOS .active): background taps use WorkoutTaps + ahead.
    expect(plugin).toContain("return current != null && foreground;");
    expect(plugin).toContain("foreground = true;");
    expect(plugin).toContain("foreground = false;");
    expect(plugin).toMatch(/if \(current == this\) \{\s*current = null;\s*foreground = false;/);
    expect(plugin).toContain('i.putExtra("ahead"');
    expect(java("WatchListenerService.java")).toContain("WorkoutService.tap(this, tap.action, tap.data);");
    expect(java("GarminLink.java")).toContain("WorkoutService.tap(appCtx, tap.action, tap.data);");
  });

  it("iOS catches the rest-over alert's buttons from launch and hands them over when the app comes back", () => {
    const app = ios("AppDelegate.swift");
    expect(app).toMatch(
      /didFinishLaunchingWithOptions[\s\S]*?UNUserNotificationCenter\.current\(\)\.delegate = EarlyNotifications\.shared/,
    );
    const plugin = ios("WorkoutSessionPlugin.swift");
    expect(plugin).toContain("EarlyNotifications.shared.handOff(to: next)");
    expect(plugin).toContain("UIApplication.didBecomeActiveNotification");
    expect(plugin).toMatch(/if action == "log" \|\| action == "add30" \{ return tap\(action, done: completionHandler\) \}/);
    expect(plugin).toContain("WorkoutTaps.remember(state: state, ahead:");
    expect(plugin).toContain("values.isExcludedFromBackup = true");
  });
});
