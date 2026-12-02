// @vitest-environment jsdom
// Finding a gym near you (docs/decisions/gym-sharing.md): the app sends a position rounded to about 1 km, shows
// the gyms listed nearby, and adding one counts toward the listing. Also: listing a gym needs an account, and
// setup can take a nearby gym instead of a preset. Network and location are faked; the store and IndexedDB are real.
import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { makeGym } from "@/lib/defaults";
import { encodeGym, kitOf } from "@/lib/gymShare";
import { useApp } from "@/lib/store";

import { App } from "./App";
import { finishOnboarding } from "./onboardTest";

vi.mock("canvas-confetti", () => ({ default: () => {} }));

const LISTED = {
  id: "0123456789abcdef",
  name: "Harbour Barbell",
  code: encodeGym({ ...kitOf(makeGym("home", "lb", "x")), name: "Harbour Barbell" }),
  unit: "lb",
  km: 1.5,
  adds: 4,
};
// Real gyms (gymPlaces.ts): one official with a setup, one nobody set up yet.
const PLACE = {
  id: "fedcba9876543210",
  citySlug: "langley-bc",
  slug: "steve-nash-fitness-world",
  name: "Steve Nash Fitness World",
  kind: "gym",
  address: "19925 Willowbrook Drive",
  city: "Langley",
  region: "BC",
  lat: 49.11734,
  lon: -122.67041,
  km: 0.8,
  hours: "",
  website: "",
  official: false,
  lifters: 3,
  code: "",
  source: "osm",
};
const OFFICIAL = {
  ...PLACE,
  id: "aaaaaaaaaaaaaaaa",
  slug: "planet-fitness",
  name: "Planet Fitness",
  official: true,
  code: encodeGym({ ...kitOf(makeGym("commercial", "kg", "y")), name: "PF" }),
};
const calls: { url: string; body: unknown }[] = [];

beforeEach(async () => {
  window.matchMedia ??= ((q: string) => ({
    matches: false,
    media: q,
    addEventListener() {},
    removeEventListener() {},
  })) as unknown as typeof window.matchMedia;
  window.scrollTo = () => {};
  location.hash = "";
  calls.length = 0;
  Object.defineProperty(navigator, "geolocation", {
    configurable: true,
    value: {
      getCurrentPosition: (ok: PositionCallback) =>
        ok({ coords: { latitude: 49.28274, longitude: -123.12071, accuracy: 900 } } as GeolocationPosition),
    },
  });
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, init?: RequestInit) => {
      const body = init?.body ? (JSON.parse(String(init.body)) as unknown) : undefined;
      calls.push({ url, body });
      if (url === `/api/gyms/?place=${OFFICIAL.id}`)
        return Response.json({ place: { ...OFFICIAL, hours: "Mo-Fr 05:00-23:00; Sa,Su off" } });
      if (url === `/api/gyms/?place=${PLACE.id}`)
        return Response.json({
          place: { ...PLACE, chain: { slug: "steve-nash-fitness-world", name: "Steve Nash Fitness World", places: 2 } },
        });
      if (url === "/api/gyms/?chain=steve-nash-fitness-world")
        return Response.json({
          chain: {
            slug: "steve-nash-fitness-world",
            name: "Steve Nash Fitness World",
            website: "https://www.snfc.example/",
            logo: "",
            places: 2,
            cities: 2,
            countries: 1,
          },
          branches: [
            {
              ...PLACE,
              id: OFFICIAL.id,
              name: "Steve Nash Fitness World",
              city: "Surrey",
              address: "1 King George Blvd",
              country: "CA",
            },
            { ...PLACE, country: "CA" },
          ],
        });
      if (url.startsWith("/api/gyms/?chain=")) return Response.json({ error: "gone" }, { status: 404 });
      if (url.startsWith("/api/gyms/?place=")) return Response.json({ error: "gone" }, { status: 404 });
      if (url.startsWith("/api/gyms/?")) return Response.json({ gyms: [LISTED], places: [OFFICIAL, PLACE] });
      if (url === "/api/gyms/") return Response.json({ ok: true });
      return Response.json({}, { status: 404 });
    }),
  );
  await useApp.getState().reset();
  useApp.setState({ ready: false });
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

async function onboard(user: ReturnType<typeof userEvent.setup>, pickNearby = false) {
  render(<App />);
  await user.click(await screen.findByRole("button", { name: "Get started" }));
  await screen.findByText("What are you training for?");
  if (pickNearby) {
    await user.click(screen.getByRole("button", { name: /^Continue$/ }));
    await user.click(screen.getByRole("button", { name: "Find gyms near you" }));
    await user.click(await screen.findByRole("button", { name: /Harbour Barbell/ }));
    await user.click(screen.getByRole("button", { name: /^Continue$/ }));
    const daysContinue = screen.queryByRole("button", { name: /^Continue$/ });
    if (daysContinue) await user.click(daysContinue);
    await user.click(screen.getByRole("button", { name: "Start training" }));
    await screen.findByText("Today's workout");
  } else {
    await finishOnboarding(user);
  }
}

describe("gyms near you", () => {
  it("finds a listed gym from Add a gym, sends only a rounded position, and counts the add", async () => {
    const user = userEvent.setup();
    await onboard(user);
    location.hash = "#/gym";
    await user.click(await screen.findByRole("button", { name: "+ Add gym" }));
    const sheet = within(screen.getByRole("dialog"));
    await user.click(sheet.getByRole("button", { name: "Find gyms near you" }));
    const found = await sheet.findByRole("button", { name: /Harbour Barbell/ });
    expect(found).toHaveTextContent("1.5 km away");
    expect(found).toHaveTextContent("added by 4 lifters");
    expect(calls.find((c) => c.url.startsWith("/api/gyms/?"))!.url).toBe("/api/gyms/?lat=49.28&lon=-123.12");
    await user.click(found);
    await user.click(await screen.findByRole("button", { name: "Add this gym" }));
    expect(useApp.getState().gyms.at(-1)).toMatchObject({ name: "Harbour Barbell" });
    expect(calls.at(-1)!.body).toEqual({ op: "added", id: LISTED.id });

    // A listing can be reported from its preview.
    await user.click(screen.getByRole("button", { name: "Report this listing" }));
    await user.click(within(screen.getByRole("dialog")).getByRole("button", { name: "It’s a home or private gym" }));
    expect(calls.at(-1)!.body).toEqual({ op: "report", id: LISTED.id, reason: "private" });
    expect(await screen.findByText("Thanks. We’ll take a look.")).toBeInTheDocument();
  });

  // docs/decisions/gyms.md "Open now": each gym with readable hours says whether it's open, and the chip filters.
  it("says which gyms are open now and filters to them", async () => {
    const user = userEvent.setup();
    await onboard(user);
    const plain = vi.mocked(fetch).getMockImplementation()!;
    vi.mocked(fetch).mockImplementation(async (url, init) =>
      String(url).startsWith("/api/gyms/?lat=")
        ? Response.json({
            gyms: [],
            places: [
              { ...OFFICIAL, hours: "24/7" },
              { ...PLACE, hours: "Mo-Su off" },
            ],
          })
        : plain(url, init),
    );
    location.hash = "#/gym";
    await user.click(await screen.findByRole("button", { name: "+ Add gym" }));
    const sheet = within(screen.getByRole("dialog"));
    await user.click(sheet.getByRole("button", { name: "Find gyms near you" }));
    expect(await sheet.findByRole("button", { name: /Planet Fitness/ })).toHaveTextContent("Open now · 24 hours");
    expect(sheet.getByRole("button", { name: /Steve Nash/ })).toHaveTextContent("Closed");
    await user.click(sheet.getByRole("button", { name: "Open now", pressed: false }));
    expect(sheet.queryByRole("button", { name: /Steve Nash/ })).toBeNull();
    expect(sheet.getByRole("button", { name: /Planet Fitness/ })).toBeInTheDocument();
    await user.click(sheet.getByRole("button", { name: "Open now", pressed: true }));
    expect(sheet.getByRole("button", { name: /Steve Nash/ })).toBeInTheDocument();
  });

  // docs/decisions/gyms.md "Map-first": with a map, the gyms ride on see-through cards over its foot, one per gym.
  it("puts the gyms on cards over the map when there is one", async () => {
    const user = userEvent.setup();
    await onboard(user);
    const plain = vi.mocked(fetch).getMockImplementation()!;
    vi.mocked(fetch).mockImplementation(async (url, init) =>
      String(url).startsWith("/api/gyms/?lat=")
        ? Response.json({ gyms: [], map: "/api/gyms/map/?ids=x", places: [{ ...OFFICIAL, hours: "24/7" }, PLACE] })
        : plain(url, init),
    );
    location.hash = "#/gym";
    await user.click(await screen.findByRole("button", { name: "+ Add gym" }));
    const sheet = within(screen.getByRole("dialog"));
    await user.click(sheet.getByRole("button", { name: "Find gyms near you" }));
    const card = await sheet.findByRole("button", { name: /Planet Fitness/ });
    expect(card).toHaveClass("glass");
    const strip = card.closest("ul")!;
    expect(strip).toHaveAttribute("data-no-swipe");
    expect(within(strip).getAllByRole("button")).toHaveLength(2);
    expect(sheet.getByRole("button", { name: "Open now", pressed: false })).toBeInTheDocument();
  });

  it("lists real gyms first, the official one with its mark, and adds one nobody set up as a typical gym", async () => {
    const user = userEvent.setup();
    await onboard(user);
    location.hash = "#/gym";
    await user.click(await screen.findByRole("button", { name: "+ Add gym" }));
    const sheet = within(screen.getByRole("dialog"));
    await user.click(sheet.getByRole("button", { name: "Find gyms near you" }));
    const buttons = (await sheet.findAllByRole("button", { pressed: false })).map((b) => b.textContent ?? "");
    expect(buttons[0]).toMatch(/^Planet Fitness\s*Official gym/);
    expect(buttons[0]).toContain("equipment set up");
    expect(buttons[1]).toContain("19925 Willowbrook Drive, Langley");
    expect(buttons[1]).toContain("3 lifters here");
    expect(sheet.getByText("Gym details © OpenStreetMap contributors")).toBeInTheDocument();
    await user.click(sheet.getByRole("button", { name: /Steve Nash/ }));
    expect(await screen.findByText(/Nobody has set up this gym’s equipment yet/)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Add this gym" }));
    expect(useApp.getState().gyms.at(-1)).toMatchObject({ name: "Steve Nash Fitness World", placeId: PLACE.id });
    expect(calls.at(-1)!.body).toEqual({ op: "added", place: PLACE.id });

    // Anyone can report a problem with a real gym's page (gymPlaceReports.ts).
    await user.click(screen.getByRole("button", { name: "Report a problem with this page" }));
    const report = within(screen.getByRole("dialog"));
    expect(report.getByRole("button", { name: "Send report" })).toBeDisabled();
    await user.click(report.getByRole("button", { name: "It’s listed twice" }));
    await user.type(report.getByLabelText("Anything that would help us fix it (optional)"), "Same as the one on 200 St");
    await user.click(report.getByRole("button", { name: "Send report" }));
    expect(calls.at(-1)!.body).toEqual({ op: "placeReport", place: PLACE.id, reason: "duplicate", note: "Same as the one on 200 St" });
    expect(await screen.findByText("Thanks. Our team will look at it.")).toBeInTheDocument();
  });

  it("opens a gym's page from its link, with its hours, and adds it with its equipment", async () => {
    const user = userEvent.setup();
    await onboard(user);
    location.hash = `#/gymplace/${OFFICIAL.id}`;
    expect(await screen.findByRole("heading", { name: /Planet Fitness/ })).toBeInTheDocument();
    expect(screen.getAllByText("Official gym").length).toBeGreaterThan(0);
    expect(screen.getByText("3 Liftsmith lifters train here")).toBeInTheDocument();
    expect(screen.getByText("Monday")).toBeInTheDocument();
    expect(screen.getAllByText("Closed")).toHaveLength(2);
    expect(screen.getByRole("link", { name: /See this gym’s page/ })).toHaveAttribute(
      "href",
      "https://www.getliftsmith.com/gyms/langley-bc/planet-fitness/",
    );
    await user.click(screen.getByRole("button", { name: "Add this gym" }));
    expect(useApp.getState().gyms.at(-1)).toMatchObject({ name: "Planet Fitness", placeId: OFFICIAL.id });
    expect(calls.at(-1)!.body).toEqual({ op: "added", place: OFFICIAL.id });

    location.hash = "#/gymplace/0000000000000000";
    expect(await screen.findByText("This gym isn’t listed")).toBeInTheDocument();
  });

  it("opens every location of a gym's chain from its page", async () => {
    const user = userEvent.setup();
    await onboard(user);
    location.hash = `#/gymplace/${PLACE.id}`;
    await user.click(await screen.findByRole("button", { name: /Part of Steve Nash Fitness World.*See all 2 locations/ }));
    expect(await screen.findByRole("heading", { name: "Steve Nash Fitness World locations" })).toBeInTheDocument();
    expect(screen.getByText("2 locations. Pick yours to see its hours and add it to Liftsmith with its equipment.")).toBeInTheDocument();
    const branches = screen.getAllByRole("button", { name: /Steve Nash Fitness World/ });
    expect(branches).toHaveLength(2);
    expect(screen.getByRole("link", { name: "Steve Nash Fitness World website" })).toHaveAttribute("href", "https://www.snfc.example/");
    await user.click(screen.getByRole("button", { name: /1 King George Blvd/ }));
    expect(location.hash).toBe(`#/gymplace/${OFFICIAL.id}`);
    expect(await screen.findByRole("heading", { name: /Planet Fitness/ })).toBeInTheDocument();

    location.hash = "#/gymchain/nope";
    expect(await screen.findByText("This gym isn’t listed")).toBeInTheDocument();
  });

  it("takes a nearby gym in setup instead of a preset", async () => {
    const user = userEvent.setup();
    await onboard(user, true);
    const { gyms, profile } = useApp.getState();
    expect(gyms).toHaveLength(1);
    expect(gyms[0]).toMatchObject({ name: "Harbour Barbell", id: profile.activeGymId });
    expect(calls.some((c) => (c.body as { op?: string } | undefined)?.op === "added")).toBe(true);
  });

  it("asks a signed-out lifter to sign in before listing a gym", async () => {
    const user = userEvent.setup();
    await onboard(user);
    location.hash = "#/gym";
    expect(await screen.findByText(/Sign in to list this gym/)).toBeInTheDocument();
    expect(screen.queryByRole("switch", { name: "List this gym nearby" })).toBeNull();
  });
});
