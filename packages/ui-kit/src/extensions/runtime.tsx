import * as React from "react";
import { sharedContext } from "../foundations/lib/sharedContext";

import type { UiExtensionRuntime, UiExtensionSurfaceDescriptor } from "./types";

const noOpRuntime: UiExtensionRuntime = {
  registerSurface: () => undefined,

  renderUi: ({ emptyFallback }) => emptyFallback ?? null,

  resolveUi: async () => [],

  runOperation: async ({ payload, execute }) => ({
    status: "completed",
    execution: "owner",
    result: await execute(payload),
  }),

  emitEvent: async () => undefined,

  resolveProviders: async () => [],
};

const UiExtensionRuntimeContext = sharedContext<UiExtensionRuntime>(
  "runtime",
  noOpRuntime,
);

/**
 * Host-owned environment identity (for example the current route). It is kept
 * separate from UiExtensionRuntime so route transitions do not invalidate the
 * runtime object, re-register every mounted surface, or rerender consumers that
 * only need extension methods.
 */
const UiExtensionEnvironmentContext = sharedContext<unknown>(
  "environment",
  null,
);

export function UiExtensionRuntimeProvider({
  runtime,
  environmentKey = null,
  children,
}: {
  runtime: UiExtensionRuntime;
  environmentKey?: unknown;
  children: React.ReactNode;
}) {
  return (
    <UiExtensionRuntimeContext.Provider value={runtime}>
      <UiExtensionEnvironmentContext.Provider value={environmentKey}>
        {children}
      </UiExtensionEnvironmentContext.Provider>
    </UiExtensionRuntimeContext.Provider>
  );
}

export function useUiExtensionRuntime(): UiExtensionRuntime {
  return React.useContext(UiExtensionRuntimeContext);
}

/**
 * Subscribe only to host environment changes that can affect extension
 * visibility/order (currently route changes). Normal semantic surface
 * registration intentionally does not consume this context.
 */
export function useUiExtensionEnvironmentKey(): unknown {
  return React.useContext(UiExtensionEnvironmentContext);
}

export function useRegisterExtensionSurface(
  descriptor: UiExtensionSurfaceDescriptor | null,
): void {
  const runtime = useUiExtensionRuntime();

  React.useEffect(() => {
    if (!descriptor) {
      return;
    }

    return runtime.registerSurface(descriptor) ?? undefined;
  }, [descriptor, runtime]);
}
