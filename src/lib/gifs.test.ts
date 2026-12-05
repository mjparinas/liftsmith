import { describe, expect, it } from "vitest";

import { gifPushText, isChatGif, isGifId, isGifUrl, parseGif } from "./gifs";

describe("gifs", () => {
  const ok = {
    id: "abc123XYZ",
    url: "https://media.giphy.com/media/abc123XYZ/200w.webp",
    preview: "https://media1.giphy.com/media/abc123XYZ/200w_s.gif",
    w: 200,
    h: 150,
    title: "Yes!",
  };

  it("accepts Giphy ids and CDN urls", () => {
    expect(isGifId("abc123XYZ")).toBe(true);
    expect(isGifId("../hack")).toBe(false);
    expect(isGifUrl(ok.url)).toBe(true);
    expect(isGifUrl("https://evil.example/x.gif")).toBe(false);
    expect(isChatGif(ok)).toBe(true);
    expect(isChatGif({ ...ok, url: "https://evil.example/x.gif" })).toBe(false);
  });

  it("parses stored JSON and builds a push line", () => {
    expect(parseGif(JSON.stringify(ok))).toEqual(ok);
    expect(parseGif("")).toBeNull();
    expect(parseGif("{")).toBeNull();
    expect(gifPushText(ok)).toBe("GIF: Yes!");
    expect(gifPushText({ ...ok, title: "  " })).toBe("GIF");
  });
});
