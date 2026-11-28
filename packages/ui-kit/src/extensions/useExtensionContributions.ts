import * as React from "react";

import type { UiResolvedContribution } from "./types";
import { useUiExtensionEnvironmentKey } from "./runtime";
import type { ExtensionSurfaceScope } from "./useExtensionSurface";

export type ExtensionContributionState<TContribution> = {
  contributions: UiResolvedContribution<TContribution>[];
  loading: boolean;
  error: Error | null;
};

/** Async contribution resolution with stale-resolution/unmount isolation. */
export function useExtensionContributions<TContribution, TPayload = unknown>({
  scope,
  point,
  payload,
  refreshKey,
}: {
  scope: ExtensionSurfaceScope;
  point: string;
  payload?: TPayload;
  refreshKey?: unknown;
}): ExtensionContributionState<TContribution> {
  const environmentKey = useUiExtensionEnvironmentKey();
  // Surface scopes are semantic facades. Hosts may rebuild the facade (for
  // example while registering the same surface) without changing what should
  // be resolved. Keep the latest resolver, but key the effect by semantic
  // identity instead of the scope object reference so an immediate resolve +
  // setState cannot turn referential churn into an update loop.
  const resolveRef = React.useRef(scope.resolve);
  resolveRef.current = scope.resolve;
  const [state, setState] = React.useState<
    ExtensionContributionState<TContribution>
  >({
    contributions: [],
    loading: scope.enabled,
    error: null,
  });

  React.useEffect(() => {
    let active = true;
    if (!scope.enabled) {
      setState({ contributions: [], loading: false, error: null });
      return () => {
        active = false;
      };
    }

    const controller = new AbortController();
    setState((current) => ({ ...current, loading: true, error: null }));
    void resolveRef
      .current<TContribution, TPayload>(point, payload, controller.signal)
      .then((contributions) => {
        if (active) setState({ contributions, loading: false, error: null });
      })
      .catch((value: unknown) => {
        if (!active) return;
        if (isAbortError(value)) {
          setState((current) => ({ ...current, loading: false, error: null }));
          return;
        }
        setState({
          contributions: [],
          loading: false,
          error: value instanceof Error ? value : new Error(String(value)),
        });
      });

    return () => {
      active = false;
      controller.abort(
        new DOMException(
          "Extension contribution resolution became stale.",
          "AbortError",
        ),
      );
    };
  }, [
    environmentKey,
    payload,
    point,
    refreshKey,
    scope.enabled,
    scope.extensionContext,
    scope.instanceKey,
    scope.surface,
    scope.surfaceKey,
  ]);

  return state;
}

function isAbortError(value: unknown): boolean {
  return (
    (typeof DOMException !== "undefined" &&
      value instanceof DOMException &&
      value.name === "AbortError") ||
    (value instanceof Error && value.name === "AbortError")
  );
}
