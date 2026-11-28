import * as React from "react";

import type {
  I18nContextValue,
  RuntimeI18nRegistryLike,
  ScopedI18nApi,
} from "./types";

const I18N_CONTEXT_KEY = Symbol.for("@plugmatica/i18n/I18nContext");
const I18N_REGISTRY_CONTEXT_KEY = Symbol.for(
  "@plugmatica/i18n/I18nRegistryContext",
);

type GlobalI18nContextStore = Record<PropertyKey, unknown>;

const globalStore = globalThis as unknown as GlobalI18nContextStore;

function getOrCreateI18nContext(): React.Context<I18nContextValue | null> {
  const existing = globalStore[I18N_CONTEXT_KEY];

  if (existing) {
    return existing as React.Context<I18nContextValue | null>;
  }

  const context = React.createContext<I18nContextValue | null>(null);

  globalStore[I18N_CONTEXT_KEY] = context;

  return context;
}

function getOrCreateI18nRegistryContext(): React.Context<RuntimeI18nRegistryLike | null> {
  const existing = globalStore[I18N_REGISTRY_CONTEXT_KEY];

  if (existing) {
    return existing as React.Context<RuntimeI18nRegistryLike | null>;
  }

  const context = React.createContext<RuntimeI18nRegistryLike | null>(null);

  globalStore[I18N_REGISTRY_CONTEXT_KEY] = context;

  return context;
}

/**
 * The context identity is shared through Symbol.for().
 *
 * This is intentional.
 *
 * Plugmatica runs a Module Federation host plus dynamically
 * loaded remotes and uses workspace packages during development.
 * Vite/HMR can instantiate the same package module more than once.
 *
 * A normal module-local createContext() would create a different
 * React context for every such module instance:
 *
 *   I18nContext A -> provider
 *   I18nContext B -> consumer
 *
 * and useContext(B) would return null.
 *
 * The global symbol gives every host-side @plugmatica/i18n module instance
 * the same Context object. Module Federation owns package-version compatibility.
 */
export const I18nContext = getOrCreateI18nContext();

/** Stable React context containing the runtime i18n registry without revision subscriptions. */
export const I18nRegistryContext = getOrCreateI18nRegistryContext();

/** Props accepted by `I18nProvider`. */
export type I18nProviderProps = {
  /** Runtime registry exposed to descendants. */
  registry: RuntimeI18nRegistryLike;
  /** React content rendered inside the i18n contexts. */
  children: React.ReactNode;
};

/**
 * This provider is deliberately synchronous.
 *
 * It never waits for the server and therefore can be
 * mounted before authentication/bootstrap.
 *
 * @param props Runtime registry and React children.
 * @returns Providers that expose registry state and operations to descendants.
 */
export function I18nProvider({ registry, children }: I18nProviderProps) {
  const revision = React.useSyncExternalStore(
    registry.subscribe,
    () => registry.revision,
    () => registry.revision,
  );

  const value = React.useMemo<I18nContextValue>(
    () => ({
      registry,

      locale: registry.locale,

      defaultLocale: registry.defaultLocale,

      revision,

      setLocale: (locale) => registry.setLocale(locale),

      ensureNamespaces: (namespaces, signal) =>
        registry.ensureNamespaces(namespaces, signal),

      createScopedApi: (namespace, allowed) =>
        registry.createScopedApi(namespace, allowed),
    }),
    [registry, revision],
  );

  return (
    <I18nRegistryContext.Provider value={registry}>
      <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
    </I18nRegistryContext.Provider>
  );
}

/**
 * Returns the stable registry object without subscribing the caller to every
 * i18n revision. Host/runtime code that only needs registry methods should use
 * this hook instead of useI18nContext().
 *
 * @returns The stable runtime i18n registry from the nearest provider.
 */
export function useI18nRegistry(): RuntimeI18nRegistryLike {
  const registry = React.useContext(I18nRegistryContext);

  if (!registry) {
    throw new Error("useI18nRegistry must be used within I18nProvider.");
  }

  return registry;
}

/**
 * Reads the subscribed i18n React context.
 * @returns Current locale state and registry operations from `I18nProvider`.
 */
export function useI18nContext(): I18nContextValue {
  const value = React.useContext(I18nContext);

  if (!value) {
    throw new Error("useI18nContext must be used within I18nProvider.");
  }

  return value;
}

/**
 * Creates and subscribes to a namespace-scoped i18n API for a React component.
 * @param namespace Namespace that owns unqualified translation keys.
 * @param allowedNamespaces Explicit cross-plugin namespace dependencies.
 * @returns A reactive scoped translation and formatting API.
 * @example
 * ```tsx
 * function OrdersTitle() {
 *   const { t } = useI18n("acme.orders");
 *   return <h1>{t("title")}</h1>;
 * }
 * ```
 */
export function useI18n(
  namespace = "common",
  allowedNamespaces: readonly string[] = [],
): ScopedI18nApi {
  const registry = useI18nRegistry();

  const dependencyKey = allowedNamespaces.join("\u0000");

  const api = React.useMemo(
    () => registry.createScopedApi(namespace, allowedNamespaces),
    [registry, namespace, dependencyKey],
  );

  React.useSyncExternalStore(
    api.subscribe,
    () => api.revision,
    () => api.revision,
  );

  return api;
}

/**
 * Subscribes a React component to an already-created scoped i18n API.
 * @param api Scoped API supplied by a host or extension contribution context.
 * @returns The same API, with the component subscribed to its revision changes.
 */
export function useScopedI18n(api: ScopedI18nApi): ScopedI18nApi {
  React.useSyncExternalStore(
    api.subscribe,
    () => api.revision,
    () => api.revision,
  );

  return api;
}

/**
 * Plugin/module loading still needs an actual gate.
 *
 * The important distinction is that the top-level
 * I18nProvider itself is NOT a gate.
 *
 * @param props Scoped API, content, loading fallback, and optional error renderer.
 * @returns Plugin content when required catalogs are ready, otherwise a fallback.
 */
export function ScopedI18nGate({
  api,
  children,
  fallback = null,
  errorFallback,
}: {
  api: ScopedI18nApi;
  children: React.ReactNode;
  fallback?: React.ReactNode;
  errorFallback?: (error: Error) => React.ReactNode;
}) {
  const revision = React.useSyncExternalStore(
    api.subscribe,
    () => api.revision,
    () => api.revision,
  );

  const [ready, setReady] = React.useState(api.isReady());

  const [error, setError] = React.useState<Error | null>(null);

  React.useEffect(() => {
    let disposed = false;

    if (api.isReady()) {
      setReady(true);
      setError(null);

      return () => {
        disposed = true;
      };
    }

    setReady(false);
    setError(null);

    /*
     * Important:
     *
     * Do NOT attach an AbortController to the namespace
     * request here.
     *
     * Namespace loading belongs to the shared registry,
     * not to the lifetime of this particular React gate.
     *
     * Multiple plugin components may be waiting for the
     * same namespace. Unmounting one consumer must not
     * cancel the shared request for everybody else.
     */
    void api.ensureReady().then(
      () => {
        if (disposed) {
          return;
        }

        setReady(api.isReady());
      },

      (value: unknown) => {
        if (disposed) {
          return;
        }

        setError(value as Error);
      },
    );

    return () => {
      /*
       * Ignore completion for this component after
       * unmount, but allow the registry/network request
       * itself to finish and populate the cache.
       */
      disposed = true;
    };
  }, [api, api.locale, revision]);

  if (error) {
    return <>{errorFallback ? errorFallback(error) : fallback}</>;
  }

  if (!ready) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
}
