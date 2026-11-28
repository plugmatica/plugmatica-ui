import { act, renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useExtensionContributions } from "./useExtensionContributions";
import type { ExtensionSurfaceScope } from "./useExtensionSurface";

function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (error: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

function scope(
  resolve: ExtensionSurfaceScope["resolve"],
): ExtensionSurfaceScope {
  return {
    enabled: true,
    surface: "tabs",
    surfaceKey: "customer.tabs",
    component: "Tabs",
    descriptor: null,
    owner: null,
    dataAttributes: {},
    point: () => undefined,
    has: () => true,
    render: () => null,
    resolve,
  };
}

describe("useExtensionContributions", () => {
  it("exposes a consistent loading state and resolved contributions", async () => {
    const pending = deferred<any[]>();
    // Real consumers receive a memoized semantic scope. Recreating it on every
    // hook state update would intentionally request another resolution forever.
    const sharedScope = scope(() => pending.promise);
    const { result } = renderHook(() =>
      useExtensionContributions({
        scope: sharedScope,
        point: "items",
      }),
    );

    expect(result.current.loading).toBe(true);
    await act(async () => pending.resolve([{ id: "extra" }]));
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.contributions).toEqual([{ id: "extra" }]);
    expect(result.current.error).toBeNull();
  });

  it("does not surface stale AbortError resolutions as extension failures", async () => {
    const abort = new DOMException(
      "Extension contribution resolution became stale.",
      "AbortError",
    );
    const sharedScope = scope(async () => {
      throw abort;
    });
    const { result } = renderHook(() =>
      useExtensionContributions({
        scope: sharedScope,
        point: "items",
      }),
    );

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.error).toBeNull();
    expect(result.current.contributions).toEqual([]);
  });

  it("contains contribution resolution failures", async () => {
    const error = new Error("load failed");
    const sharedScope = scope(async () => {
      throw error;
    });
    const { result } = renderHook(() =>
      useExtensionContributions({
        scope: sharedScope,
        point: "items",
      }),
    );
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.error).toBe(error);
    expect(result.current.contributions).toEqual([]);
  });

  it("ignores a stale async result after cleanup", async () => {
    const first = deferred<any[]>();
    const second = deferred<any[]>();
    const resolver = vi
      .fn()
      .mockImplementationOnce(() => first.promise)
      .mockImplementationOnce(() => second.promise);
    const sharedScope = scope(resolver);
    const { result, rerender } = renderHook(
      ({ refreshKey }) =>
        useExtensionContributions({
          scope: sharedScope,
          point: "items",
          refreshKey,
        }),
      { initialProps: { refreshKey: 1 } },
    );

    rerender({ refreshKey: 2 });
    await act(async () => second.resolve([{ id: "new" }]));
    await waitFor(() =>
      expect(result.current.contributions).toEqual([{ id: "new" }]),
    );
    await act(async () => first.resolve([{ id: "stale" }]));
    expect(result.current.contributions).toEqual([{ id: "new" }]);
  });

  it("aborts stale contribution resolution when the semantic request changes", async () => {
    const signals: AbortSignal[] = [];
    const resolver: ExtensionSurfaceScope["resolve"] = async (
      _point,
      _payload,
      signal,
    ) => {
      if (signal) signals.push(signal);
      return [];
    };
    const sharedScope = scope(resolver);
    const { rerender, unmount } = renderHook(
      ({ refreshKey }) =>
        useExtensionContributions({
          scope: sharedScope,
          point: "items",
          refreshKey,
        }),
      { initialProps: { refreshKey: 1 } },
    );

    await waitFor(() => expect(signals).toHaveLength(1));
    expect(signals[0]?.aborted).toBe(false);

    rerender({ refreshKey: 2 });
    await waitFor(() => expect(signals).toHaveLength(2));
    expect(signals[0]?.aborted).toBe(true);
    expect(signals[0]?.reason).toMatchObject({ name: "AbortError" });
    expect(signals[1]?.aborted).toBe(false);

    unmount();
    expect(signals[1]?.aborted).toBe(true);
    expect(signals[1]?.reason).toMatchObject({ name: "AbortError" });
  });

  it("does not re-resolve forever when an equivalent scope object is recreated", async () => {
    const resolver = vi.fn(async () => []);
    const { result } = renderHook(() =>
      useExtensionContributions({
        scope: scope(resolver),
        point: "items",
      }),
    );

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(resolver).toHaveBeenCalledTimes(1);

    await act(async () => {
      await Promise.resolve();
    });
    expect(resolver).toHaveBeenCalledTimes(1);
  });
});
