/** Public host-owned catalogs available to every plugin through `t()`. */
export const SHARED_I18N_NAMESPACES = ["common", "terms"] as const;

/** Host-owned catalogs. Plugins cannot own any of these namespaces. */
export const RESERVED_I18N_NAMESPACES = [
  "common",
  "terms",
  "runtime-shell",
] as const;

/** Default locale used by Plugmatica's shared i18n contracts. */
export const SHARED_I18N_DEFAULT_LOCALE = "en-GB";

/** Namespace names that plugins may reference as shared catalogs. */
export type SharedI18nNamespace = (typeof SHARED_I18N_NAMESPACES)[number];
/** Namespace names reserved for catalogs owned by the Plugmatica host. */
export type ReservedI18nNamespace = (typeof RESERVED_I18N_NAMESPACES)[number];

/**
 * Contract versions of host-owned catalogs.
 *
 * v2 replaces the old core/ui/term split with:
 * - common: reusable platform UI vocabulary (including UI-kit copy)
 * - terms: CLDR/ICU count-aware platform terminology
 * - runtime-shell: shell-owned feature copy, not a plugin shared dependency
 */
export const SHARED_I18N_CATALOG_VERSIONS: Record<
  ReservedI18nNamespace,
  string
> = {
  /** Contract version of the shared `common` catalog. */
  common: "2.0.0",
  /** Contract version of the shared `terms` catalog. */
  terms: "2.0.0",
  /** Contract version of the host-owned `runtime-shell` catalog. */
  "runtime-shell": "2.0.0",
};

/** ICU interpolation values supplied to a translated message. */
export type TranslationValues = Record<string, unknown>;
/** Translation keys mapped to their ICU message strings. */
export type MessageDictionary = Record<string, string>;

/** Parsed representation of a local, shared, or explicit translation reference. */
export type TranslationReference = {
  /** Namespace that owns the resolved key. */
  namespace: string;
  /** Translation key within the resolved namespace. */
  key: string;
  /** Whether the original reference explicitly named a namespace. */
  explicit: boolean;
  /** True for the ergonomic `$common.*` / `$terms.*` shared-reference syntax. */
  shared: boolean;
};

/** One namespace returned by the runtime bundle endpoint. */
export type I18nNamespaceBundle = {
  /** Messages contained in the namespace. */
  messages: MessageDictionary;
  /** Server revision for this namespace, or `null` when not supplied. */
  revision: string | null;
};

/** Runtime response containing requested translation namespaces for a locale. */
export type I18nBundleResponse = {
  /** Resolved locale represented by the response. */
  locale: string;
  /** Locale fallback chain used while resolving messages. */
  fallbackChain: string[];
  /** Aggregate server revision for the returned bundle. */
  revision: string;
  /** Namespace payloads keyed by namespace. */
  namespaces: Record<string, I18nNamespaceBundle>;
};

/** Request passed to an i18n bundle loader. */
export type I18nBundleRequest = {
  /** Locale to load. */
  locale: string;
  /** Namespaces required by the caller. */
  namespaces: string[];
  /** Optional cancellation signal for the load. */
  signal?: AbortSignal;
};

/**
 * Loads runtime translation namespaces for one locale.
 * @param request Locale, namespaces, and optional cancellation signal.
 * @returns The resolved bundle response.
 */
export type I18nBundleLoader = (
  request: I18nBundleRequest,
) => Promise<I18nBundleResponse>;

/** Stable diagnostic codes emitted by the i18n runtime. */
export type I18nDiagnosticCode =
  | "i18n_bundle_load_started"
  | "i18n_bundle_load_completed"
  | "i18n_bundle_load_failed"
  | "i18n_missing_message"
  | "i18n_format_failed"
  | "i18n_namespace_forbidden"
  | "i18n_locale_changed";

/** Structured diagnostic emitted for i18n loading, lookup, and formatting events. */
export type I18nDiagnostic = {
  /** Stable machine-readable diagnostic code. */
  code: I18nDiagnosticCode;
  /** Severity of the diagnostic. */
  level: "debug" | "info" | "warning" | "error";
  /** Human-readable diagnostic message. */
  message: string;
  /** Locale active when the diagnostic was emitted. */
  locale: string;
  /** Namespace involved in the diagnostic, when applicable. */
  namespace?: string;
  /** Translation key involved in the diagnostic, when applicable. */
  key?: string;
  /** Operation duration in milliseconds, when measured. */
  durationMs?: number;
  /** Additional structured diagnostic context. */
  details?: Record<string, unknown>;
};

/**
 * Receives structured i18n diagnostics.
 * @param diagnostic Diagnostic emitted by the runtime.
 */
export type I18nDiagnosticSink = (diagnostic: I18nDiagnostic) => void;
/** Listener notified when observable i18n state changes. */
export type I18nListener = () => void;

/** Locale -> namespace -> messages compiled directly into the host. */
export type EmbeddedI18nCatalogs = Record<
  string,
  Record<string, MessageDictionary>
>;

/** Locale-aware value formatting helpers exposed by a scoped i18n API. */
export type ScopedI18nFormatApi = {
  /**
   * Formats a date value using the active locale.
   * @param value Date-compatible value to format.
   * @param options Intl date formatting options.
   * @returns Localized date text.
   */
  date: (
    value: string | number | Date,
    options?: Intl.DateTimeFormatOptions,
  ) => string;
  /**
   * Formats a date and time using the active locale.
   * @param value Date-compatible value to format.
   * @param options Intl date formatting options overriding the defaults.
   * @returns Localized date/time text.
   */
  dateTime: (
    value: string | number | Date,
    options?: Intl.DateTimeFormatOptions,
  ) => string;
  /**
   * Formats a number using the active locale.
   * @param value Numeric value to format.
   * @param options Intl number formatting options.
   * @returns Localized number text.
   */
  number: (value: number, options?: Intl.NumberFormatOptions) => string;
  /**
   * Formats a monetary amount using the active locale.
   * @param value Numeric amount to format.
   * @param currency ISO currency code.
   * @param options Additional Intl number formatting options.
   * @returns Localized currency text.
   */
  currency: (
    value: number,
    currency: string,
    options?: Intl.NumberFormatOptions,
  ) => string;
  /**
   * Formats a ratio as a localized percentage.
   * @param value Ratio to format.
   * @param options Intl number formatting options.
   * @returns Localized percentage text.
   */
  percent: (value: number, options?: Intl.NumberFormatOptions) => string;
  /**
   * Formats a byte count using a suitable binary-sized unit.
   * @param value Byte count to format.
   * @param options Intl number formatting options.
   * @returns Localized byte value and unit.
   */
  bytes: (value: number, options?: Intl.NumberFormatOptions) => string;
  /**
   * Formats a date/time relative to now or a supplied reference time.
   * @param value Target date/time.
   * @param options Relative-time options plus an optional reference `now` value.
   * @returns Localized relative-time text.
   */
  relativeTime: (
    value: string | number | Date,
    options?: Intl.RelativeTimeFormatOptions & { now?: string | number | Date },
  ) => string;
  /**
   * Formats a list of strings using the active locale.
   * @param values Values to join.
   * @param options Intl list formatting options.
   * @returns Localized list text.
   */
  list: (values: readonly string[], options?: Intl.ListFormatOptions) => string;
};

/** Namespace-scoped translation and formatting API used by plugins and host modules. */
export type ScopedI18nApi = {
  /** Active locale. */
  readonly locale: string;
  /** Fallback locale used by the registry. */
  readonly defaultLocale: string;
  /** Namespace used for local translation keys. */
  readonly namespace: string;
  /** Observable revision incremented when relevant i18n state changes. */
  readonly revision: number;

  /**
   * Resolves and formats a translated message.
   *
   * - `t("feature.key")` resolves in the current feature/plugin namespace.
   * - `t("$common.actions.save")` resolves reusable platform vocabulary.
   * - `t("$terms.plugin", { count })` resolves CLDR/ICU terminology.
   * - `t("vendor.orders:title")` remains available for declared cross-plugin
   *   catalog dependencies.
   *
   * @param reference Local, shared, or explicit translation reference.
   * @param values ICU interpolation values.
   * @returns The localized formatted message, or the configured fallback text.
   */
  t: (reference: string, values?: TranslationValues) => string;

  /** Locale-aware value formatting; text translation still always uses `t()`. */
  readonly format: ScopedI18nFormatApi;

  /**
   * Formats a date with the active locale.
   * @param value Date-compatible value to format.
   * @param options Intl date formatting options.
   * @returns Localized date text.
   * @deprecated Prefer `format.date(...)`.
   */
  formatDate: (
    value: string | number | Date,
    options?: Intl.DateTimeFormatOptions,
  ) => string;
  /**
   * Formats a number with the active locale.
   * @param value Numeric value to format.
   * @param options Intl number formatting options.
   * @returns Localized number text.
   * @deprecated Prefer `format.number(...)`.
   */
  formatNumber: (value: number, options?: Intl.NumberFormatOptions) => string;
  /**
   * Formats a monetary amount with the active locale.
   * @param value Numeric amount to format.
   * @param currency ISO currency code.
   * @param options Additional Intl number formatting options.
   * @returns Localized currency text.
   * @deprecated Prefer `format.currency(...)`.
   */
  formatCurrency: (
    value: number,
    currency: string,
    options?: Intl.NumberFormatOptions,
  ) => string;
  /**
   * Resolves the localized display name for a currency code.
   * @param currency ISO currency code.
   * @returns Localized currency name when available.
   */
  currencyName: (currency: string) => string;

  /**
   * Loads namespaces required by this scoped API.
   * @param signal Optional cancellation signal.
   * @returns A promise that resolves when required namespaces are ready.
   */
  ensureReady: (signal?: AbortSignal) => Promise<void>;
  /**
   * Checks whether all namespaces required by the scoped API are loaded.
   * @returns Whether the scoped API's required namespaces are currently ready.
   */
  isReady: () => boolean;
  /**
   * Subscribes to scoped i18n changes.
   * @param listener Callback invoked when the scoped revision changes.
   * @returns An unsubscribe function.
   */
  subscribe: (listener: I18nListener) => () => void;
};

/** Construction options for a runtime i18n registry. */
export type I18nRegistryOptions = {
  /** Initial locale. */
  locale: string;
  /** Locale used as the final fallback. */
  defaultLocale: string;
  /** Locales the runtime allows. */
  supportedLocales: string[];
  /** Catalogs bundled directly into the host. */
  embeddedCatalogs?: EmbeddedI18nCatalogs;
  /**
   * Optional loader for runtime catalogs.
   * @param request Locale and namespaces to load.
   * @returns Loaded runtime bundle.
   */
  loader?: I18nBundleLoader;
  /** Namespaces loaded eagerly when the registry initializes. */
  eagerNamespaces?: string[];
  /**
   * Optional diagnostic sink.
   * @param diagnostic Structured diagnostic emitted by the registry.
   */
  diagnosticSink?: I18nDiagnosticSink;
};

/** Runtime-provided configuration applied to an existing i18n registry. */
export type RuntimeI18nConfiguration = {
  /** Locale selected by runtime/bootstrap policy. */
  locale: string;
  /** Runtime fallback locale. */
  defaultLocale: string;
  /** Locales allowed by runtime policy. */
  supportedLocales: string[];
  /**
   * Loader used for runtime catalogs.
   * @param request Locale and namespaces to load.
   * @returns Loaded runtime bundle.
   */
  loader: I18nBundleLoader;
  /** Namespaces that should be loaded eagerly. */
  eagerNamespaces?: string[];
  /** Optional runtime configuration revision used for cache/state invalidation. */
  runtimeRevision?: string;
};

/** Options controlling how a namespace-scoped i18n API loads catalogs. */
export type ScopedI18nOptions = {
  /** Whether the scoped API should load its own namespace when ensuring readiness. */
  loadOwnNamespace?: boolean;
};

/** React-facing i18n context value supplied by `I18nProvider`. */
export type I18nContextValue = {
  /** Runtime registry backing the context. */
  registry: RuntimeI18nRegistryLike;
  /** Active locale. */
  locale: string;
  /** Fallback locale. */
  defaultLocale: string;
  /** Observable registry revision. */
  revision: number;
  /**
   * Changes the active locale.
   * @param locale Requested locale.
   * @returns A promise that resolves after required catalogs are initialized.
   */
  setLocale: (locale: string) => Promise<void>;
  /**
   * Ensures namespaces are loaded for the active locale.
   * @param namespaces Namespace names to load.
   * @param signal Optional cancellation signal.
   * @returns A promise that resolves when the namespaces are available.
   */
  ensureNamespaces: (
    namespaces: string[],
    signal?: AbortSignal,
  ) => Promise<void>;
  /**
   * Creates a namespace-scoped translation API.
   * @param namespace Owning namespace for local keys.
   * @param allowedNamespaces Explicit cross-namespace dependencies.
   * @param options Scoped loading options.
   * @returns A scoped translation and formatting API.
   */
  createScopedApi: (
    namespace: string,
    allowedNamespaces?: readonly string[],
    options?: ScopedI18nOptions,
  ) => ScopedI18nApi;
};

/** Minimal runtime registry contract consumed by React and plugin-facing helpers. */
export type RuntimeI18nRegistryLike = {
  /** Active locale. */
  readonly locale: string;
  /** Fallback locale. */
  readonly defaultLocale: string;
  /** Observable registry revision. */
  readonly revision: number;
  /**
   * Changes the active locale.
   * @param locale Requested locale.
   * @returns A promise that resolves after required catalogs are initialized.
   */
  setLocale(locale: string): Promise<void>;
  /**
   * Applies runtime/bootstrap i18n configuration.
   * @param configuration Runtime configuration to apply.
   * @param signal Optional cancellation signal.
   * @returns A promise that resolves after the configuration has been initialized.
   */
  applyRuntimeConfig(
    configuration: RuntimeI18nConfiguration,
    signal?: AbortSignal,
  ): Promise<void>;
  /**
   * Ensures namespaces are loaded for the active locale.
   * @param namespaces Namespace names to load.
   * @param signal Optional cancellation signal.
   * @returns A promise that resolves when the namespaces are available.
   */
  ensureNamespaces(namespaces: string[], signal?: AbortSignal): Promise<void>;
  /**
   * Creates a namespace-scoped translation API.
   * @param namespace Owning namespace for local keys.
   * @param allowedNamespaces Explicit cross-namespace dependencies.
   * @param options Scoped loading options.
   * @returns A scoped translation and formatting API.
   */
  createScopedApi(
    namespace: string,
    allowedNamespaces?: readonly string[],
    options?: ScopedI18nOptions,
  ): ScopedI18nApi;
  /**
   * Subscribes to registry changes.
   * @param listener Callback invoked when the registry revision changes.
   * @returns An unsubscribe function.
   */
  subscribe(listener: I18nListener): () => void;
};

/** Compile-time mapping from arbitrary identifiers to declared translation keys. */
export type DeclaredMessageMap = Record<string, string>;
