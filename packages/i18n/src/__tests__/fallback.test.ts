import { describe, expect, it } from "vitest";

import { createFallbackScopedI18n } from "../fallback";

describe("createFallbackScopedI18n", () => {
  it("implements the complete scoped formatting API", () => {
    const api = createFallbackScopedI18n("test", "en-GB");

    expect(api.format.number(1234)).toBe("1,234");
    expect(api.format.percent(0.5)).toBe("50%");
    expect(api.format.bytes(1536)).toBe("1.5 KB");
    expect(api.format.list(["A", "B"])).toContain("A");
    expect(api.format.list(["A", "B"])).toContain("B");
  });

  it("keeps deprecated format helpers compatible with format", () => {
    const api = createFallbackScopedI18n("test", "en-GB");

    expect(api.formatNumber(1234)).toBe(api.format.number(1234));
    expect(api.formatCurrency(12.5, "GBP")).toBe(
      api.format.currency(12.5, "GBP"),
    );
  });
});
