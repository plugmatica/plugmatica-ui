import { describe, expect, it } from "vitest";
import { localeChain, resolveLocale } from "../locale";

describe("locale fallback", () => {
  it("walks BCP-47 subtags before the namespace default locale", () => {
    expect(localeChain("zh-Hant-TW", "en-GB")).toEqual([
      "zh-Hant-TW",
      "zh-Hant",
      "zh",
      "en-GB",
      "en",
    ]);
  });
});


describe("locale preference resolution", () => {
  it("considers every preferred language before the runtime default", () => {
    expect(
      resolveLocale(["es-MX", "fr-CA"], ["en-GB", "fr", "de-DE"]),
    ).toBe("fr");
    expect(
      resolveLocale([null, "bad_locale!", "de-DE"], ["en-GB", "de-DE"]),
    ).toBe("de-DE");
  });

  it("falls back to the default after preferences, retaining canonical output", () => {
    expect(resolveLocale(["es-MX", "it-IT"], ["en-GB", "de-DE"])).toBe("en-GB");
    expect(resolveLocale([], ["en", "de-DE"], "en-GB")).toBe("en");
  });
});
