import { afterEach, describe, expect, it, vi } from "vitest";

import { fromGiphy, listGifs, resolveGif } from "./giphy";

const item = {
  id: "gif1",
  title: "Lift!",
  rating: "g",
  images: {
    fixed_width: {
      url: "https://media.giphy.com/media/gif1/200w.gif",
      webp: "https://media.giphy.com/media/gif1/200w.webp",
      width: "200",
      height: "120",
    },
    fixed_width_still: { url: "https://media.giphy.com/media/gif1/200w_s.gif" },
  },
};

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("fromGiphy", () => {
  it("keeps g and pg and prefers webp", () => {
    expect(fromGiphy(item)).toEqual({
      id: "gif1",
      url: "https://media.giphy.com/media/gif1/200w.webp",
      preview: "https://media.giphy.com/media/gif1/200w_s.gif",
      w: 200,
      h: 120,
      title: "Lift!",
    });
    expect(fromGiphy({ ...item, rating: "pg" })).not.toBeNull();
    expect(fromGiphy({ ...item, rating: "pg-13" })).toBeNull();
    expect(fromGiphy({ ...item, rating: "r" })).toBeNull();
  });
});

describe("listGifs and resolveGif", () => {
  it("says off when the key is missing", async () => {
    vi.stubEnv("GIPHY_API_KEY", "");
    expect(await listGifs("")).toEqual({ gifs: [], off: true });
    expect(await resolveGif("gif1")).toEqual({ error: "off" });
  });

  it("searches through Giphy and resolves an id", async () => {
    vi.stubEnv("GIPHY_API_KEY", "test-key");
    const fetchMock = vi.fn(async (url: string) => {
      const u = String(url);
      if (u.includes("/v1/gifs/search") || u.includes("/v1/gifs/trending")) {
        return Response.json({ data: [item] });
      }
      if (u.includes("/v1/gifs/gif1")) return Response.json({ data: item });
      if (u.includes("/v1/gifs/bad")) return Response.json({ data: { ...item, rating: "r" } });
      return new Response("nope", { status: 404 });
    });
    vi.stubGlobal("fetch", fetchMock);

    expect(await listGifs("lift")).toEqual({
      gifs: [
        {
          id: "gif1",
          url: "https://media.giphy.com/media/gif1/200w.webp",
          preview: "https://media.giphy.com/media/gif1/200w_s.gif",
          w: 200,
          h: 120,
          title: "Lift!",
        },
      ],
      off: false,
    });
    expect(String(fetchMock.mock.calls[0]![0])).toContain("rating=pg");
    expect(await resolveGif("gif1")).toMatchObject({ id: "gif1", title: "Lift!" });
    expect(await resolveGif("bad")).toEqual({ error: "rated" });
    expect(await resolveGif("../x")).toEqual({ error: "bad" });
  });
});
