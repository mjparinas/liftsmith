import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { pushBack, resetBack, startBackButton } from "./back";

// Predictive back on Android: on Today with nothing open the system handles back itself (so the home screen
// peeks in behind the app), and our handler comes back the moment something would want back.

const app = vi.hoisted(() => ({
  toggles: [] as boolean[],
  listener: null as null | (() => void),
  minimized: 0,
}));
vi.mock("@capacitor/app", () => ({
  App: {
    addListener: (_: string, fn: () => void) => {
      app.listener = fn;
      return Promise.resolve({ remove: () => Promise.resolve() });
    },
    toggleBackButtonHandler: ({ enabled }: { enabled: boolean }) => {
      app.toggles.push(enabled);
      return Promise.resolve();
    },
    minimizeApp: () => {
      app.minimized++;
      return Promise.resolve();
    },
  },
}));

function android(homeOnBack: boolean | null) {
  const listeners: (() => void)[] = [];
  vi.stubGlobal("window", {
    addEventListener: (_: string, fn: () => void) => listeners.push(fn),
    removeEventListener: (_: string, fn: () => void) => listeners.splice(listeners.indexOf(fn), 1),
  });
  vi.stubGlobal("Capacitor", {
    isNativePlatform: () => true,
    getPlatform: () => "android",
    Plugins: homeOnBack === null ? {} : { SystemBack: { homeOnBack: () => Promise.resolve({ value: homeOnBack }) } },
  });
  return { hashchange: () => listeners.forEach((fn) => fn()) };
}

describe("handing back to the system on Today", () => {
  let route = "today";
  const nav = { depth: () => 0, atRoot: () => route === "today", back: vi.fn() };
  beforeEach(() => {
    route = "today";
    app.toggles.length = 0;
    app.minimized = 0;
  });
  afterEach(() => {
    resetBack();
    vi.unstubAllGlobals();
  });

  it("switches our handler off on Today and back on when a sheet opens or the screen changes", async () => {
    const win = android(true);
    await startBackButton(nav);
    expect(app.toggles).toEqual([false]);
    const close = pushBack(() => {});
    expect(app.toggles).toEqual([false, true]);
    close();
    expect(app.toggles).toEqual([false, true, false]);
    route = "stats";
    win.hashchange();
    expect(app.toggles).toEqual([false, true, false, true]);
    route = "today";
    win.hashchange();
    expect(app.toggles).toEqual([false, true, false, true, false]);
  });

  it("starts with our handler on when the app opens on another screen", async () => {
    android(true);
    route = "workout";
    await startBackButton(nav);
    expect(app.toggles).toEqual([]);
  });

  it("gives the handler back when it stops", async () => {
    android(true);
    const stop = await startBackButton(nav);
    stop();
    expect(app.toggles).toEqual([false, true]);
  });

  it.each([false, null])("keeps handling back itself where the system wouldn't keep the app alive (%s)", async (value) => {
    android(value);
    await startBackButton(nav);
    pushBack(() => {})();
    expect(app.toggles).toEqual([]);
    app.listener?.();
    expect(app.minimized).toBe(1);
  });
});
