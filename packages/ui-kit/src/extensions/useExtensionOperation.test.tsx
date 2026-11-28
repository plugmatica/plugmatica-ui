import { standardExtensionSurfaces } from "@plugmatica/semantic-contracts";
import { act, renderHook, waitFor } from "@testing-library/react";
import * as React from "react";
import { describe, expect, it } from "vitest";

import { UiExtensionRuntimeProvider } from "./runtime";
import type { UiExtensionOperationRequest, UiExtensionRuntime } from "./types";
import { useExtensionOperation } from "./useExtensionOperation";
import type { ExtensionSurfaceScope } from "./useExtensionSurface";

function actionScope(): ExtensionSurfaceScope {
  const contract = standardExtensionSurfaces.action;
  return {
    enabled: true,
    surface: "action",
    surfaceKey: "records.save",
    component: "Button",
    descriptor: {
      surface: contract.surface,
      surfaceKey: "records.save",
      component: "Button",
      contract: contract.contract,
      points: contract.points,
      operations: contract.operations,
    },
    owner: null,
    dataAttributes: {},
    point: (key) => contract.points.find((point) => point.key === key),
    has: (key) => contract.points.some((point) => point.key === key),
    render: () => null,
    resolve: async () => [],
  };
}

function runtime(
  runOperation: UiExtensionRuntime["runOperation"],
): UiExtensionRuntime {
  return {
    registerSurface: () => undefined,
    renderUi: () => null,
    resolveUi: async () => [],
    runOperation,
    emitEvent: async () => undefined,
    resolveProviders: async () => [],
  };
}

function wrapper(extensionRuntime: UiExtensionRuntime) {
  return function Wrapper({ children }: { children: React.ReactNode }) {
    return (
      <UiExtensionRuntimeProvider runtime={extensionRuntime}>
        {children}
      </UiExtensionRuntimeProvider>
    );
  };
}

describe("useExtensionOperation", () => {
  it("aborts an in-flight operation when its semantic instance unmounts", async () => {
    let receivedSignal: AbortSignal | undefined;
    const runOperation: UiExtensionRuntime["runOperation"] = async <
      TPayload,
      TResult,
    >(
      request: UiExtensionOperationRequest<TPayload, TResult>,
    ) => {
      receivedSignal = request.signal;
      await new Promise<void>((resolve) => {
        request.signal?.addEventListener("abort", () => resolve(), {
          once: true,
        });
      });
      return {
        status: "cancelled",
        execution: "none",
        result: undefined,
      };
    };
    const extensionRuntime = runtime(runOperation);
    const { result, unmount } = renderHook(
      () => useExtensionOperation(actionScope()),
      { wrapper: wrapper(extensionRuntime) },
    );

    let operation!: Promise<unknown>;
    act(() => {
      operation = result.current("click", {}, async () => undefined);
    });
    await waitFor(() => expect(receivedSignal).toBeDefined());
    expect(receivedSignal?.aborted).toBe(false);

    unmount();
    expect(receivedSignal?.aborted).toBe(true);
    expect(receivedSignal?.reason).toMatchObject({ name: "AbortError" });
    await operation;
  });

  it("combines caller cancellation with the semantic instance lifetime", async () => {
    let receivedSignal: AbortSignal | undefined;
    const runOperation: UiExtensionRuntime["runOperation"] = async <
      TPayload,
      TResult,
    >(
      request: UiExtensionOperationRequest<TPayload, TResult>,
    ) => {
      receivedSignal = request.signal;
      await new Promise<void>((resolve) => {
        request.signal?.addEventListener("abort", () => resolve(), {
          once: true,
        });
      });
      return {
        status: "cancelled",
        execution: "none",
        result: undefined,
      };
    };
    const extensionRuntime = runtime(runOperation);
    const caller = new AbortController();
    const { result } = renderHook(() => useExtensionOperation(actionScope()), {
      wrapper: wrapper(extensionRuntime),
    });

    let operation!: Promise<unknown>;
    act(() => {
      operation = result.current(
        "click",
        {},
        async () => undefined,
        caller.signal,
      );
    });
    await waitFor(() => expect(receivedSignal).toBeDefined());
    expect(receivedSignal).not.toBe(caller.signal);

    const reason = new DOMException("Caller cancelled.", "AbortError");
    caller.abort(reason);
    expect(receivedSignal?.aborted).toBe(true);
    expect(receivedSignal?.reason).toBe(reason);
    await operation;
  });
});
