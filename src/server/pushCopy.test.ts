import { describe, expect, it } from "vitest";

import { variantIndex } from "@/lib/pushVariant";

import { pushAlert } from "./pushCopy";

describe("pushCopy", () => {
  it("sends a title and rotates the body by recipient, kind and day", () => {
    const a = pushAlert("en", "follow", "acc-a:follow:2026-12-01", { name: "Blair", text: "", workout: "" });
    const b = pushAlert("en", "follow", "acc-a:follow:2026-12-02", { name: "Blair", text: "", workout: "" });
    expect(a.title).toBeTruthy();
    expect(a.body).toContain("Blair");
    if (variantIndex("acc-a:follow:2026-12-01") !== variantIndex("acc-a:follow:2026-12-02")) {
      expect(a.body).not.toBe(b.body);
    }
  });

  it("uses French catalogue lines", () => {
    const { title, body } = pushAlert("fr", "request", "acc-b:request:2026-12-05", { name: "Alex", text: "", workout: "" });
    expect(title.length).toBeGreaterThan(0);
    expect(body).toMatch(/Alex/);
  });
});
