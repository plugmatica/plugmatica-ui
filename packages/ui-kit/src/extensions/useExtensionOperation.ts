import * as React from "react";

import { useUiExtensionRuntime } from "./runtime";
import type {
  UiExtensionOperationRequest,
  UiExtensionOperationResult,
} from "./types";
import type { ExtensionSurfaceScope } from "./useExtensionSurface";

export type ExtensionOperationRunner = <TPayload = unknown, TResult = unknown>(
  operation: string,
  payload: TPayload,
  execute: UiExtensionOperationRequest<TPayload, TResult>["execute"],
  signal?: AbortSignal,
) => Promise<UiExtensionOperationResult<TResult>>;

export function useExtensionOperation(
  scope: ExtensionSurfaceScope,
): ExtensionOperationRunner {
  const runtime = useUiExtensionRuntime();
  const lifetimeController = React.useRef<AbortController | null>(null);

  React.useEffect(() => {
    const controller = new AbortController();
    lifetimeController.current = controller;
    return () => {
      if (lifetimeController.current === controller) {
        lifetimeController.current = null;
      }
      controller.abort(
        new DOMException(
          "Semantic extension instance unmounted.",
          "AbortError",
        ),
      );
    };
  }, [scope.instanceKey, scope.surface, scope.surfaceKey]);

  return React.useCallback<ExtensionOperationRunner>(
    async (operation, payload, execute, signal) => {
      if (!scope.enabled || !scope.surfaceKey) {
        return {
          status: "completed",
          execution: "owner",
          result: await execute(payload),
        };
      }

      if (!scope.descriptor?.operations.includes(operation)) {
        throw new Error(
          `Standard surface '${scope.surface}' does not expose operation '${operation}'. Supported operations: ${scope.descriptor?.operations.join(", ") || "(none)"}.`,
        );
      }

      const combined = combineAbortSignals(
        lifetimeController.current?.signal,
        signal,
      );
      try {
        return await runtime.runOperation({
          surface: scope.descriptor.surface,
          surfaceKey: scope.surfaceKey,
          instanceKey: scope.instanceKey,
          extensionContext: scope.extensionContext,
          operation,
          surfaceDescriptor: scope.descriptor,
          payload,
          execute,
          signal: combined.signal,
        });
      } finally {
        combined.dispose();
      }
    },
    [runtime, scope],
  );
}

function combineAbortSignals(...candidates: Array<AbortSignal | undefined>): {
  signal?: AbortSignal;
  dispose(): void;
} {
  const signals = candidates.filter((candidate): candidate is AbortSignal =>
    Boolean(candidate),
  );
  if (signals.length === 0) return { signal: undefined, dispose() {} };
  if (signals.length === 1) return { signal: signals[0], dispose() {} };

  const controller = new AbortController();
  const alreadyAborted = signals.find((signal) => signal.aborted);
  if (alreadyAborted) {
    controller.abort(alreadyAborted.reason);
    return { signal: controller.signal, dispose() {} };
  }

  const onAbort = (event: Event) => {
    const source = event.currentTarget as AbortSignal;
    if (!controller.signal.aborted) controller.abort(source.reason);
  };
  for (const signal of signals) {
    signal.addEventListener("abort", onAbort, { once: true });
  }
  return {
    signal: controller.signal,
    dispose() {
      for (const signal of signals) {
        signal.removeEventListener("abort", onAbort);
      }
    },
  };
}
