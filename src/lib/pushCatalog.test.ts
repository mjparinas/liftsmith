import { describe, expect, it } from "vitest";

import { MSG_LANGS } from "./messageText";
import { assertVariantCatalog, RMD_PUSH_VARIANT_KEYS } from "./pushVariant";

describe("push notification catalogues", () => {
  for (const lang of MSG_LANGS) {
    it(`has local push variants in ${lang}`, () => {
      expect(() => assertVariantCatalog(lang, RMD_PUSH_VARIANT_KEYS)).not.toThrow();
    });
  }
});
