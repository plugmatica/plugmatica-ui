import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

// Vitest globals are intentionally disabled, so Testing Library cannot
// register its automatic cleanup hook. Unmount React roots between tests.
afterEach(cleanup);

// jsdom has no layout engine. Public UI Kit controls (including Slider)
// still register size observers when mounted. Chart resize behaviour has
// its own controllable observer in beta/all-components.test.tsx.
if (typeof globalThis.ResizeObserver === "undefined") {
  class ResizeObserverMock {
    observe() {}
    unobserve() {}
    disconnect() {}
  }

  Object.defineProperty(globalThis, "ResizeObserver", {
    configurable: true,
    writable: true,
    value: ResizeObserverMock,
  });
}
