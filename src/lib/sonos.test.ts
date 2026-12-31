// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { create } from "zustand";

import type { SonosGroup, SonosNow } from "./cloud";
import { useCloud } from "./connections";
import { setLab } from "./labs";
import {
  applyHeard,
  followVolume,
  followWorkout,
  HEARD_HOLD_MS,
  musicSteps,
  optimistic,
  pickGroup,
  refreshSonosVolume,
  resetSonosHeard,
  setSonosPrefs,
  SONOS_DEFAULTS,
  sonosSend,
  useSonos,
  VOLUME_POLL_MS,
  watchSonosVolume,
  type SonosPrefs,
} from "./sonos";
import type { Active } from "./store/workout";
import { ACCOUNT_KEY } from "./syncOutbox";

const NOW = 1_800_000_000_000;
const prefs: SonosPrefs = { ...SONOS_DEFAULTS, group: "G1", groupName: "Garage" };
// Only the fields the music rules read.
const active = (over: Partial<Active> = {}) => ({ sessionId: "s1", startedAt: NOW - 1000, restUntil: null, ...over }) as Active;

describe("musicSteps", () => {
  it("starts the music at the set volume with a new workout, or the chosen favourite", () => {
    expect(musicSteps(null, active(), prefs, NOW)).toEqual([{ do: "play" }, { do: "volume", level: 40 }]);
    expect(musicSteps(null, active(), { ...prefs, startFavourite: "7" }, NOW)).toEqual([
      { do: "favourite", id: "7" },
      { do: "volume", level: 40 },
    ]);
  });

  it("leaves a workout coming back from storage alone", () => {
    expect(musicSteps(null, active({ startedAt: NOW - 10 * 60_000 }), prefs, NOW)).toEqual([]);
  });

  it("turns down for rest and back up when rest is skipped", () => {
    const set = active();
    const rest = active({ restUntil: NOW + 90_000 });
    expect(musicSteps(set, rest, prefs, NOW)).toEqual([{ do: "volume", level: 25 }]);
    expect(musicSteps(rest, active({ restUntil: null }), prefs, NOW)).toEqual([{ do: "volume", level: 40 }]);
    // +30 s while resting changes nothing.
    expect(musicSteps(rest, active({ restUntil: NOW + 120_000 }), prefs, NOW)).toEqual([]);
  });

  it("pauses at the end only when asked, and does nothing when not following", () => {
    expect(musicSteps(active(), null, prefs, NOW)).toEqual([{ do: "pause" }]);
    expect(musicSteps(active(), null, { ...prefs, pauseAtEnd: false }, NOW)).toEqual([]);
    expect(musicSteps(null, active(), { ...prefs, follow: false }, NOW)).toEqual([]);
  });
});

describe("followVolume", () => {
  it("makes the level chosen during a set the set volume, and during rest the rest volume", () => {
    expect(followVolume(prefs, false, 55)).toEqual({ setVolume: 55 });
    expect(followVolume(prefs, true, 15)).toEqual({ restVolume: 15 });
  });
  it("lifts the set volume with a rest volume above it, so rest is never louder", () => {
    expect(followVolume(prefs, true, 50)).toEqual({ restVolume: 50, setVolume: 50 });
  });
  it("saves nothing when the level is unchanged or Follow my workout is off", () => {
    expect(followVolume(prefs, false, 40)).toBeNull();
    expect(followVolume(prefs, true, 25)).toBeNull();
    expect(followVolume({ ...prefs, follow: false }, false, 70)).toBeNull();
  });
  it("keeps the next set and rest at the new levels", () => {
    const next = { ...prefs, ...followVolume(prefs, false, 60)! };
    const rest = active({ restUntil: NOW + 90_000 });
    expect(musicSteps(rest, active({ restUntil: null }), next, NOW)).toEqual([{ do: "volume", level: 60 }]);
  });
});

describe("pickGroup", () => {
  const g = (id: string, name: string, playing = false): SonosGroup => ({ id, name, household: "H", playing });
  it("keeps the saved speaker, finds it by name after regrouping, else the one playing", () => {
    const groups = [g("A", "Kitchen"), g("B2", "Garage"), g("C", "Den", true)];
    expect(pickGroup(groups, { group: "A", groupName: "Kitchen" })?.id).toBe("A");
    expect(pickGroup(groups, { group: "B1", groupName: "Garage" })?.id).toBe("B2");
    expect(pickGroup(groups, { group: null, groupName: null })?.id).toBe("C");
    expect(pickGroup([], prefs)).toBeNull();
  });
});

describe("optimistic", () => {
  const now: SonosNow = {
    group: "G1",
    playing: false,
    volume: 98,
    muted: false,
    track: null,
    artist: null,
    image: null,
    source: null,
    canSkip: true,
    canSkipBack: true,
  };
  it("shows the change straight away, within 0 to 100", () => {
    expect(optimistic(now, { do: "play" }).playing).toBe(true);
    expect(optimistic(now, { do: "nudge", delta: 5 }).volume).toBe(100);
    expect(optimistic({ ...now, volume: null }, { do: "volume", level: 10 }).volume).toBeNull();
    expect(optimistic(now, { do: "mute", muted: true })).toMatchObject({ muted: true, volume: 98 });
  });
});

describe("prefs", () => {
  afterEach(() => localStorage.clear());
  it("never lets rest be louder than sets", () => {
    setSonosPrefs({ setVolume: 30, restVolume: 60 });
    expect(useSonos.getState().prefs).toMatchObject({ setVolume: 30, restVolume: 30 });
  });
});

describe("followWorkout", () => {
  let posts: unknown[];
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(NOW);
    posts = [];
    localStorage.setItem(ACCOUNT_KEY, JSON.stringify({ token: "tok", id: "a1" }));
    setLab("labSonos", true);
    useCloud.setState({ status: { ready: {} as never, linked: { sonos: { since: NOW } } } });
    useSonos.setState({ prefs, state: null, error: null });
    vi.stubGlobal(
      "fetch",
      vi.fn(async (_url: string, init?: RequestInit) => {
        if (init?.body) posts.push(JSON.parse(String(init.body)));
        return new Response("{}", { status: 200 });
      }),
    );
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    localStorage.clear();
    useCloud.setState({ status: null });
  });

  it("turns down for rest and back up once when rest runs out", async () => {
    const store = create<{ active: Active | null }>(() => ({ active: active() }));
    const off = followWorkout(store);
    store.setState({ active: active({ restUntil: NOW + 60_000 }) });
    await vi.advanceTimersByTimeAsync(0);
    expect(posts).toEqual([{ group: "G1", command: { do: "volume", level: 25 } }]);
    await vi.advanceTimersByTimeAsync(60_000);
    expect(posts.at(-1)).toEqual({ group: "G1", command: { do: "volume", level: 40 } });
    expect(posts).toHaveLength(2);
    off();
  });

  it("does nothing while the lab is off", async () => {
    setLab("labSonos", false);
    const store = create<{ active: Active | null }>(() => ({ active: active() }));
    const off = followWorkout(store);
    store.setState({ active: null });
    await vi.advanceTimersByTimeAsync(0);
    expect(posts).toEqual([]);
    off();
  });

  it("pauses at the end and reads Sonos again so playing isn't left stale", async () => {
    const nowPlaying = {
      group: "G1",
      playing: true,
      volume: 40,
      muted: false,
      track: "Lift Off",
      artist: null,
      image: null,
      source: null,
      canSkip: true,
      canSkipBack: true,
    };
    useSonos.setState({
      prefs,
      state: {
        groups: [{ id: "G1", name: "Garage", household: "H", playing: true }],
        favourites: [],
        now: nowPlaying,
      },
      error: null,
    });
    vi.stubGlobal(
      "fetch",
      vi.fn(async (_url: string, init?: RequestInit) => {
        if (init?.body) posts.push(JSON.parse(String(init.body)));
        return new Response(
          JSON.stringify({
            groups: [{ id: "G1", name: "Garage", household: "H", playing: false }],
            favourites: [],
            now: { ...nowPlaying, playing: false },
          }),
          { status: 200 },
        );
      }),
    );
    const store = create<{ active: Active | null }>(() => ({ active: active() }));
    const off = followWorkout(store);
    store.setState({ active: null });
    await vi.advanceTimersByTimeAsync(0);
    expect(posts).toEqual([{ group: "G1", command: { do: "pause" } }]);
    expect(useSonos.getState().state?.now?.playing).toBe(false);
    await vi.advanceTimersByTimeAsync(400);
    expect(useSonos.getState().state?.now?.playing).toBe(false);
    expect(useSonos.getState().state?.groups[0]?.playing).toBe(false);
    off();
  });
});

const playing = {
  group: "G1",
  playing: true,
  volume: 40,
  muted: false,
  track: "Lift Off",
  artist: null,
  image: null,
  source: null,
  canSkip: true,
  canSkipBack: true,
};

describe("applyHeard", () => {
  beforeEach(() => {
    resetSonosHeard();
    localStorage.clear();
    useSonos.setState({
      prefs,
      state: { groups: [{ id: "G1", name: "Garage", household: "H", playing: true }], favourites: [], now: playing },
      error: null,
    });
  });
  afterEach(() => {
    resetSonosHeard();
    localStorage.clear();
  });

  it("moves the slider when the speaker volume changes on the phone, and keeps that as the set volume", () => {
    applyHeard({ volume: 62, muted: false }, false);
    expect(useSonos.getState().state?.now?.volume).toBe(62);
    expect(useSonos.getState().prefs.setVolume).toBe(62);
  });

  it("during rest, a louder speaker becomes the rest volume", () => {
    applyHeard({ volume: 18, muted: false }, true);
    expect(useSonos.getState().prefs).toMatchObject({ setVolume: 40, restVolume: 18 });
  });

  it("shows a mute from the Sonos app without changing the saved volumes", () => {
    applyHeard({ volume: 40, muted: true }, false);
    expect(useSonos.getState().state?.now?.muted).toBe(true);
    expect(useSonos.getState().prefs).toMatchObject({ setVolume: 40, restVolume: 25 });
  });

  it("ignores a stale reading while our own volume command is still landing", async () => {
    localStorage.setItem(ACCOUNT_KEY, JSON.stringify({ token: "tok", id: "a1" }));
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response("{}", { status: 200 })),
    );
    await sonosSend({ do: "volume", level: 25 });
    applyHeard({ volume: 40, muted: false }, true);
    expect(useSonos.getState().state?.now?.volume).toBe(25);
    expect(useSonos.getState().prefs.restVolume).toBe(25);
    applyHeard({ volume: 25, muted: false }, true);
    expect(useSonos.getState().state?.now?.volume).toBe(25);
    vi.unstubAllGlobals();
    localStorage.removeItem(ACCOUNT_KEY);
  });

  it("after the hold, a different reading is the lifter again", async () => {
    vi.useFakeTimers();
    localStorage.setItem(ACCOUNT_KEY, JSON.stringify({ token: "tok", id: "a1" }));
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response("{}", { status: 200 })),
    );
    await sonosSend({ do: "volume", level: 25 });
    vi.advanceTimersByTime(HEARD_HOLD_MS);
    applyHeard({ volume: 55, muted: false }, false);
    expect(useSonos.getState().state?.now?.volume).toBe(55);
    expect(useSonos.getState().prefs.setVolume).toBe(55);
    vi.useRealTimers();
    vi.unstubAllGlobals();
    localStorage.removeItem(ACCOUNT_KEY);
  });
});

describe("watchSonosVolume", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    resetSonosHeard();
    localStorage.setItem(ACCOUNT_KEY, JSON.stringify({ token: "tok", id: "a1" }));
    setLab("labSonos", true);
    useCloud.setState({ status: { ready: {} as never, linked: { sonos: { since: NOW } } } });
    useSonos.setState({
      prefs,
      state: { groups: [{ id: "G1", name: "Garage", household: "H", playing: true }], favourites: [], now: playing },
      error: null,
    });
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    resetSonosHeard();
    localStorage.clear();
    useCloud.setState({ status: null });
  });

  it("reads the speaker volume while the card is on screen, and stops when the app is hidden", async () => {
    const urls: string[] = [];
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string) => {
        urls.push(String(url));
        return new Response(JSON.stringify({ volume: 71, muted: false }), { status: 200 });
      }),
    );
    const off = watchSonosVolume(() => false);
    await vi.advanceTimersByTimeAsync(VOLUME_POLL_MS);
    expect(urls.some((u) => u.includes("live=1"))).toBe(true);
    expect(useSonos.getState().state?.now?.volume).toBe(71);
    expect(useSonos.getState().prefs.setVolume).toBe(71);
    const n = urls.length;
    Object.defineProperty(document, "visibilityState", { configurable: true, get: () => "hidden" });
    document.dispatchEvent(new Event("visibilitychange"));
    await vi.advanceTimersByTimeAsync(VOLUME_POLL_MS * 3);
    expect(urls.length).toBe(n);
    Object.defineProperty(document, "visibilityState", { configurable: true, get: () => "visible" });
    off();
  });

  it("asks only for volume, not the whole household", async () => {
    const fetch = vi.fn(async () => new Response(JSON.stringify({ volume: 33, muted: true }), { status: 200 }));
    vi.stubGlobal("fetch", fetch);
    await refreshSonosVolume();
    expect(String((fetch.mock.calls[0] as unknown as [string] | undefined)?.[0])).toMatch(/live=1/);
    expect(useSonos.getState().state?.now).toMatchObject({ volume: 33, muted: true });
  });
});
