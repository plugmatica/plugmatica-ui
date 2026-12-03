import * as React from "react";
import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import {
  isPlainPrimaryClick,
  UiNavigationProvider,
  useUiNavigation,
} from "./navigation";

describe("host navigation bridge", () => {
  it("is optional for standalone consumers", () => {
    const { result } = renderHook(() => useUiNavigation());
    expect(result.current).toBeNull();
  });

  it("passes the host navigator through context without changing its options", async () => {
    const navigate = vi.fn().mockResolvedValue(undefined);
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <UiNavigationProvider navigate={navigate}>
        {children}
      </UiNavigationProvider>
    );
    const { result } = renderHook(() => useUiNavigation(), { wrapper });
    await result.current?.("/reports?sort=recent", { replace: true });
    expect(navigate).toHaveBeenCalledWith("/reports?sort=recent", {
      replace: true,
    });
  });

  it("uses the nearest nested host navigator and restores its parent on exit", async () => {
    const parent = vi.fn();
    const child = vi.fn();
    const { result, rerender } = renderHook(() => useUiNavigation(), {
      wrapper: ({ children }) => (
        <UiNavigationProvider navigate={parent}>
          {children}
        </UiNavigationProvider>
      ),
    });
    expect(result.current).toBe(parent);
    const nested = renderHook(() => useUiNavigation(), {
      wrapper: ({ children }) => (
        <UiNavigationProvider navigate={parent}>
          <UiNavigationProvider navigate={child}>
            {children}
          </UiNavigationProvider>
        </UiNavigationProvider>
      ),
    });
    await nested.result.current?.("/child");
    expect(child).toHaveBeenCalledWith("/child");
    expect(parent).not.toHaveBeenCalled();
    nested.unmount();
    rerender();
    expect(result.current).toBe(parent);
  });

  it("upgrades only unmodified, unprevented primary clicks", () => {
    const plain = {
      button: 0,
      defaultPrevented: false,
      metaKey: false,
      ctrlKey: false,
      shiftKey: false,
      altKey: false,
    };
    expect(isPlainPrimaryClick(plain)).toBe(true);
    expect(isPlainPrimaryClick({ ...plain, button: 1 })).toBe(false);
    expect(isPlainPrimaryClick({ ...plain, defaultPrevented: true })).toBe(
      false,
    );
    for (const modifier of [
      "metaKey",
      "ctrlKey",
      "shiftKey",
      "altKey",
    ] as const) {
      expect(isPlainPrimaryClick({ ...plain, [modifier]: true })).toBe(false);
    }
  });
});
