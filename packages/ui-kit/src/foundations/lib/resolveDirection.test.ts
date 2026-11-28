import { describe, expect, it } from "vitest";
import { resolveElementDirection } from "./resolveDirection";

describe("effective direction for keyboard controls and portals", () => {
  it("honours nested HTML dir values even when computed inheritance is unavailable", () => {
    const wrapper = document.createElement("div");
    wrapper.setAttribute("dir", "rtl");
    const nested = document.createElement("button");
    wrapper.appendChild(nested);
    expect(resolveElementDirection(nested)).toBe("rtl");

    nested.setAttribute("dir", "ltr");
    expect(resolveElementDirection(nested)).toBe("ltr");
  });

  it("falls back to CSS direction when no explicit dir ancestor exists", () => {
    const element = document.createElement("button");
    element.style.direction = "rtl";
    expect(resolveElementDirection(element)).toBe("rtl");
  });

  it("defaults to ltr for detached or unspecified hosts", () => {
    expect(resolveElementDirection(null)).toBe("ltr");
    expect(resolveElementDirection(document.createElement("div"))).toBe("ltr");
  });
});
