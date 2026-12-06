// @vitest-environment jsdom
import { describe, expect, it } from "vitest";

import { copyLook, floatSupported } from "./floatRest";

describe("floating rest timer", () => {
  it("is offered only where the browser can float a window", () => {
    expect(floatSupported({ documentPictureInPicture: {} })).toBe(true);
    expect(floatSupported({})).toBe(false);
    expect(floatSupported(undefined)).toBe(false);
    // jsdom has no Document Picture-in-Picture, like Safari and Firefox.
    expect(floatSupported()).toBe(false);
  });

  it("carries the page's styles and theme into the floating window", () => {
    const style = document.createElement("style");
    style.textContent = ".display { font-weight: 800; }";
    document.head.append(style);
    document.documentElement.setAttribute("data-theme", "light");
    document.documentElement.classList.add("calm");
    const to = document.implementation.createHTMLDocument("float");
    copyLook(document, to);
    expect(to.documentElement.getAttribute("data-theme")).toBe("light");
    expect(to.documentElement.classList.contains("calm")).toBe(true);
    expect(to.head.querySelector("style")?.textContent).toContain(".display");
  });
});
