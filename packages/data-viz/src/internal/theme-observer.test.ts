import { afterEach, describe, expect, it, vi } from "vitest";
import { observeChartTheme } from "./theme-observer";

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

describe("chart theme ancestry", () => {
  it("rerenders for nested theme overrides and stops observing after cleanup", async () => {
    const scope = document.createElement("section");
    const inner = document.createElement("div");
    scope.append(inner);
    document.body.append(scope);
    const callback = vi.fn();
    const dispose = observeChartTheme(inner, callback);
    scope.setAttribute("data-theme", "dark");
    await new Promise<void>((resolve) => setTimeout(resolve, 0));
    expect(callback).toHaveBeenCalled();
    callback.mockClear();
    dispose();
    scope.setAttribute("data-theme", "light");
    await new Promise<void>((resolve) => setTimeout(resolve, 0));
    expect(callback).not.toHaveBeenCalled();
  });
});
