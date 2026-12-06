import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { feel, haptic, oops, sound } from "./juice";

type Call = [string, unknown];

function fakeNative(haptics?: Record<string, (a?: unknown) => Promise<unknown>>) {
  const calls: Call[] = [];
  const rec = (name: string) => (a?: unknown) => {
    calls.push([name, a]);
    return Promise.resolve();
  };
  vi.stubGlobal("window", {
    Capacitor: {
      isNativePlatform: () => true,
      Plugins: {
        Haptics: haptics ?? {
          impact: rec("impact"),
          notification: rec("notification"),
          selectionStart: rec("selectionStart"),
          selectionChanged: rec("selectionChanged"),
          selectionEnd: rec("selectionEnd"),
        },
      },
    },
  });
  return calls;
}

beforeEach(() => {
  vi.useFakeTimers();
  feel.haptics = true;
  feel.sound = true;
  feel.calm = false;
});
afterEach(() => {
  vi.runOnlyPendingTimers();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("haptic vocabulary", () => {
  it("maps each kind to the native haptic it promises", () => {
    const calls = fakeNative();
    haptic("select");
    haptic("tick");
    haptic("toggle");
    haptic("thud");
    haptic("error");
    expect(calls).toEqual([
      ["selectionStart", undefined],
      ["selectionChanged", undefined],
      ["impact", { style: "LIGHT" }],
      ["impact", { style: "MEDIUM" }],
      ["impact", { style: "HEAVY" }],
      ["notification", { type: "ERROR" }],
    ]);
    vi.advanceTimersByTime(80);
    expect(calls.at(-1)).toEqual(["selectionEnd", undefined]);
  });

  it("keeps one selection session across a slider's steps, then closes it", () => {
    const calls = fakeNative();
    haptic("select");
    haptic("select");
    expect(calls.map(([name]) => name)).toEqual(["selectionStart", "selectionChanged", "selectionChanged"]);
    vi.advanceTimersByTime(80);
    expect(calls.map(([name]) => name)).toEqual(["selectionStart", "selectionChanged", "selectionChanged", "selectionEnd"]);
  });

  it("uses a light impact when the phone has no selection session", () => {
    const calls: Call[] = [];
    const rec = (name: string) => (a?: unknown) => {
      calls.push([name, a]);
      return Promise.resolve();
    };
    fakeNative({ impact: rec("impact") });
    haptic("select");
    expect(calls).toEqual([["impact", { style: "LIGHT" }]]);
  });

  it("a double tap is two crisp taps, and celebrate adds a success after it", () => {
    const calls = fakeNative();
    haptic("celebrate");
    vi.runAllTimers();
    expect(calls).toEqual([
      ["impact", { style: "MEDIUM" }],
      ["impact", { style: "MEDIUM" }],
      ["notification", { type: "SUCCESS" }],
    ]);
  });

  it("does nothing with Vibration off", () => {
    const calls = fakeNative();
    feel.haptics = false;
    haptic("toggle");
    oops();
    vi.runAllTimers();
    expect(calls).toEqual([]);
  });

  it("falls back to navigator.vibrate on the web", () => {
    const vibrate = vi.fn();
    vi.stubGlobal("navigator", { vibrate });
    haptic("double");
    haptic("toggle");
    expect(vibrate).toHaveBeenNthCalledWith(1, [22, 70, 22]);
    expect(vibrate).toHaveBeenNthCalledWith(2, 14);
  });
});

describe("rich celebration haptics", () => {
  function richNative(play: (a?: unknown) => Promise<unknown>) {
    const calls = fakeNative();
    const w = window as unknown as { Capacitor: { Plugins: Record<string, unknown> } };
    w.Capacitor.Plugins.RichHaptics = {
      play: (a?: unknown) => {
        calls.push(["rich", a]);
        return play(a);
      },
    };
    return calls;
  }

  it("plays the named pattern through the native plugin", async () => {
    const calls = richNative(() => Promise.resolve({ played: true }));
    haptic("pr");
    haptic("levelUp");
    haptic("finish");
    haptic("crate");
    await vi.runAllTimersAsync();
    expect(calls).toEqual([
      ["rich", { pattern: "pr" }],
      ["rich", { pattern: "levelUp" }],
      ["rich", { pattern: "finish" }],
      ["rich", { pattern: "crate" }],
    ]);
  });

  it("falls back to the plain buzz when the phone can't play patterns or the plugin fails", async () => {
    const calls = richNative(() => Promise.resolve({ played: false }));
    haptic("finish");
    await vi.runAllTimersAsync();
    expect(calls).toEqual([
      ["rich", { pattern: "finish" }],
      ["notification", { type: "SUCCESS" }],
    ]);
    const failing = richNative(() => Promise.reject(new Error("no engine")));
    haptic("pr");
    await vi.runAllTimersAsync();
    expect(failing.slice(1)).toEqual([
      ["impact", { style: "MEDIUM" }],
      ["impact", { style: "MEDIUM" }],
      ["notification", { type: "SUCCESS" }],
    ]);
  });

  it("keeps the plain buzz in Lean mode, on an older app without the plugin and on the web", async () => {
    const calls = richNative(() => Promise.resolve({ played: true }));
    feel.calm = true;
    haptic("finish");
    await vi.runAllTimersAsync();
    expect(calls).toEqual([["notification", { type: "SUCCESS" }]]);
    feel.calm = false;
    const old = fakeNative();
    haptic("finish");
    expect(old).toEqual([["notification", { type: "SUCCESS" }]]);
    vi.unstubAllGlobals();
    const vibrate = vi.fn();
    vi.stubGlobal("navigator", { vibrate });
    haptic("finish");
    expect(vibrate).toHaveBeenCalledWith([20, 40, 20, 40, 60]);
  });

  it("stays silent with Vibration off", async () => {
    const calls = richNative(() => Promise.resolve({ played: true }));
    feel.haptics = false;
    haptic("pr");
    await vi.runAllTimersAsync();
    expect(calls).toEqual([]);
  });
});

describe("new sounds", () => {
  it("never throw without Web Audio", () => {
    expect(() => {
      sound.toggle(true);
      sound.toggle(false);
      sound.pop();
      sound.error();
      sound.done();
    }).not.toThrow();
  });
});
