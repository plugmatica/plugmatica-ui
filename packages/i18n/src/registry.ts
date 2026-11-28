import { formatIcuMessage } from "./formatter";
import { localeChain, normalizeLocale, resolveLocale } from "./locale";
import { canAccessNamespace, resolveTranslationReference } from "./reference";
import { createScopedFormatApi } from "./scoped-format";
import { SHARED_I18N_NAMESPACES } from "./types";
import type {
  EmbeddedI18nCatalogs,
  I18nBundleLoader,
  I18nDiagnostic,
  I18nListener,
  I18nRegistryOptions,
  MessageDictionary,
  RuntimeI18nConfiguration,
  ScopedI18nApi,
  TranslationValues,
} from "./types";

type EmbeddedMessage = {
  message: string;
  locale: string;
};

/** Runtime registry that owns locale state, catalog loading, translation, and subscriptions. */
export class RuntimeI18nRegistry {
  #locale: string;

  /**
   * The runtime-provided default locale.
   *
   * This can change once bootstrap is applied.
   */
  #defaultLocale: string;

  /**
   * The fallback compiled into the application bundle.
   *
   * This never changes after construction. It means
   * embedded English can still rescue the application
   * even if the runtime later declares another default
   * locale and its i18n endpoint is unavailable.
   */
  readonly #embeddedDefaultLocale: string;

  #supportedLocales: string[];

  #loader: I18nBundleLoader | null;

  #eagerNamespaces: string[];

  readonly #diagnosticSink?: I18nRegistryOptions["diagnosticSink"];

  readonly #embeddedCatalogs: Map<string, Map<string, MessageDictionary>>;

  /**
   * Effective remote/runtime messages for the current
   * locale.
   */
  #messages = new Map<string, MessageDictionary>();

  #loadedNamespaces = new Set<string>();

  #loadingNamespaces = new Map<string, Promise<void>>();

  #listeners = new Set<I18nListener>();

  #revision = 0;

  /**
   * Changes that invalidate every scoped translation view (locale/runtime
   * configuration changes). Scoped APIs use this separately from the global
   * revision so loading an unrelated plugin namespace does not rerender every
   * mounted plugin.
   */
  #environmentRevision = 0;

  /** Per-namespace revisions used by scoped subscriptions. */
  #namespaceRevisions = new Map<string, number>();

  #bundleRevision = "";

  /**
   * Prevents an old in-flight bundle request from
   * populating a newly configured registry.
   */
  #generation = 0;

  constructor(options: I18nRegistryOptions) {
    const defaultLocale =
      normalizeLocale(options.defaultLocale) ?? options.defaultLocale;

    this.#embeddedDefaultLocale = defaultLocale;

    this.#defaultLocale = defaultLocale;

    this.#supportedLocales = normalizeSupportedLocales(
      options.supportedLocales,
      defaultLocale,
    );

    this.#locale = resolveLocale(
      [options.locale],
      this.#supportedLocales,
      this.#defaultLocale,
    );

    this.#loader = options.loader ?? null;

    this.#eagerNamespaces = uniqueNamespaces(options.eagerNamespaces ?? []);

    this.#embeddedCatalogs = normalizeEmbeddedCatalogs(
      options.embeddedCatalogs ?? {},
    );

    this.#diagnosticSink = options.diagnosticSink;
  }

  /** Current locale selected by the registry. @returns The currently active locale. */
  get locale(): string {
    return this.#locale;
  }

  /** Runtime locale used as the final configured fallback. @returns The runtime fallback locale. */
  get defaultLocale(): string {
    return this.#defaultLocale;
  }

  /** Global observable revision for registry state. @returns The global observable registry revision. */
  get revision(): number {
    return this.#revision;
  }

  /** Runtime bundle/configuration revision supplied by bootstrap. @returns The runtime bundle/configuration revision, when supplied. */
  get bundleRevision(): string {
    return this.#bundleRevision;
  }

  /**
   * Subscribes to registry revision changes.
   * @param listener Callback invoked after observable registry state changes.
   * @returns An unsubscribe function.
   */
  subscribe = (listener: I18nListener): (() => void) => {
    this.#listeners.add(listener);

    return () => {
      this.#listeners.delete(listener);
    };
  };

  /**
   * Loads the currently configured eager namespaces.
   *
   * Before bootstrap this succeeds synchronously when
   * those namespaces exist in the embedded catalogs.
   *
   * @param signal Optional cancellation signal for runtime bundle loading.
   * @returns A promise that resolves when eager namespaces are ready.
   */
  async initialize(signal?: AbortSignal): Promise<void> {
    await this.ensureNamespaces(this.#eagerNamespaces, signal);
  }

  /**
   * Applies authoritative runtime/bootstrap i18n
   * configuration to the EXISTING registry.
   *
   * This deliberately does not replace the registry.
   *
   * @param configuration Authoritative runtime/bootstrap i18n configuration.
   * @param signal Optional cancellation signal for eager bundle loading.
   * @returns A promise that resolves after the configuration is applied and eager loading is attempted.
   */
  async applyRuntimeConfig(
    configuration: RuntimeI18nConfiguration,
    signal?: AbortSignal,
  ): Promise<void> {
    const previousLocale = this.#locale;

    const nextDefaultLocale =
      normalizeLocale(configuration.defaultLocale) ??
      configuration.defaultLocale;

    const nextSupportedLocales = normalizeSupportedLocales(
      configuration.supportedLocales,
      nextDefaultLocale,
    );

    const nextLocale = resolveLocale(
      [configuration.locale, this.#locale],
      nextSupportedLocales,
      nextDefaultLocale,
    );

    this.#defaultLocale = nextDefaultLocale;

    this.#supportedLocales = nextSupportedLocales;

    this.#locale = nextLocale;

    this.#loader = configuration.loader;

    this.#eagerNamespaces = uniqueNamespaces(
      configuration.eagerNamespaces ?? [],
    );

    this.#resetRemoteState();

    this.#bundleRevision = configuration.runtimeRevision ?? "";

    this.#bump();

    if (previousLocale !== nextLocale) {
      this.#emit({
        code: "i18n_locale_changed",
        level: "info",
        message: `Locale changed from '${previousLocale}' to '${nextLocale}'.`,
        locale: nextLocale,
        details: {
          previousLocale,
          source: "runtime_bootstrap",
        },
      });
    }

    /**
     * Host runtime translations are an enrichment of
     * the embedded shell.
     *
     * A remote i18n outage must not turn a successful
     * runtime bootstrap into a blank application.
     *
     * ensureNamespaces() already emits the actual
     * diagnostic, so intentionally swallow it here.
     */
    try {
      await this.initialize(signal);
    } catch {
      // Embedded catalogs remain available.
    }
  }

  /**
   * Changes the active locale and reloads eager runtime catalogs.
   * @param locale Requested locale.
   * @returns A promise that resolves after eager namespaces initialize for the resolved locale.
   */
  async setLocale(locale: string): Promise<void> {
    const next = resolveLocale(
      [locale],
      this.#supportedLocales,
      this.#defaultLocale,
    );

    if (next === this.#locale) {
      return;
    }

    const previous = this.#locale;

    this.#locale = next;

    this.#resetRemoteState();

    this.#bump();

    this.#emit({
      code: "i18n_locale_changed",
      level: "info",
      message: `Locale changed from '${previous}' to '${next}'.`,
      locale: next,
      details: {
        previousLocale: previous,
        source: "user",
      },
    });

    /**
     * If this fails, the caller can surface the locale
     * switch error, but the registry itself remains
     * usable because embedded fallback still exists.
     */
    await this.initialize();
  }

  /**
   * Checks whether a namespace is ready for the active runtime context.
   * @param namespace Namespace to test.
   * @returns `true` when the effective namespace catalog is available.
   */
  isNamespaceLoaded(namespace: string): boolean {
    const normalizedNamespace = namespace.trim();

    if (!normalizedNamespace) {
      return false;
    }

    /**
     * Before runtime bootstrap there is no remote
     * provider to wait for. An embedded namespace is
     * therefore immediately ready.
     */
    if (!this.#loader) {
      return this.#hasEmbeddedNamespace(normalizedNamespace);
    }

    /**
     * Once runtime bootstrap exists, "ready" means the
     * effective runtime catalog has been resolved.
     *
     * Embedded catalogs remain fallback data, but they
     * do not hide a pending plugin/host-context catalog load.
     */
    return this.#loadedNamespaces.has(normalizedNamespace);
  }

  /**
   * Ensures a set of namespaces is loaded for the active locale.
   * @param namespaces Namespace names required by the caller.
   * @param signal Optional cancellation signal for newly-started loads.
   * @returns A promise that resolves when all requested namespaces are ready.
   */
  async ensureNamespaces(
    namespaces: string[],
    signal?: AbortSignal,
  ): Promise<void> {
    const wanted = uniqueNamespaces(namespaces);

    const pending = wanted.filter(
      (namespace) => !this.isNamespaceLoaded(namespace),
    );

    if (pending.length === 0) {
      return;
    }

    /**
     * This is only expected if someone attempts to
     * execute plugin-scoped code before bootstrap.
     *
     * Common/terms/runtime-shell do not hit this path because they are
     * embedded.
     */
    if (!this.#loader) {
      throw new Error(
        [
          "Runtime i18n is not configured yet.",
          "The following namespaces are not embedded:",
          pending.join(", "),
        ].join(" "),
      );
    }

    const alreadyLoading = pending
      .map((namespace) => this.#loadingNamespaces.get(namespace))
      .filter((value): value is Promise<void> => Boolean(value));

    const fresh = pending.filter(
      (namespace) => !this.#loadingNamespaces.has(namespace),
    );

    if (fresh.length > 0) {
      const startedAt = performanceNow();

      this.#emit({
        code: "i18n_bundle_load_started",
        level: "debug",
        message: `Loading ${fresh.length} i18n namespace(s).`,
        locale: this.#locale,
        details: {
          namespaces: fresh,
        },
      });

      const requestLocale = this.#locale;

      const requestGeneration = this.#generation;

      const loader = this.#loader;

      const request = loader({
        locale: requestLocale,
        namespaces: fresh,
        signal,
      })
        .then((bundle) => {
          /**
           * Locale/runtime context may have changed
           * while this request was in flight.
           */
          if (
            requestGeneration !== this.#generation ||
            requestLocale !== this.#locale
          ) {
            return;
          }

          for (const namespace of fresh) {
            const value = bundle.namespaces[namespace];

            this.#messages.set(namespace, value?.messages ?? {});

            this.#loadedNamespaces.add(namespace);
            this.#namespaceRevisions.set(
              namespace,
              (this.#namespaceRevisions.get(namespace) ?? 0) + 1,
            );
          }

          this.#bundleRevision = bundle.revision;

          this.#bump();

          this.#emit({
            code: "i18n_bundle_load_completed",
            level: "info",
            message: `Loaded ${fresh.length} i18n namespace(s).`,
            locale: requestLocale,
            durationMs: performanceNow() - startedAt,
            details: {
              namespaces: fresh,
              revision: bundle.revision,
              fallbackChain: bundle.fallbackChain,
            },
          });
        })
        .catch((error: unknown) => {
          this.#emit({
            code: "i18n_bundle_load_failed",
            level: "error",
            message: "Failed to load i18n namespaces.",
            locale: requestLocale,
            durationMs: performanceNow() - startedAt,
            details: {
              namespaces: fresh,
              error: serializeError(error),
            },
          });

          throw error;
        })
        .finally(() => {
          for (const namespace of fresh) {
            if (this.#loadingNamespaces.get(namespace) === request) {
              this.#loadingNamespaces.delete(namespace);
            }
          }
        });

      for (const namespace of fresh) {
        this.#loadingNamespaces.set(namespace, request);
      }

      alreadyLoading.push(request);
    }

    await Promise.all(alreadyLoading);
  }

  /**
   * Creates a namespace-scoped translation and formatting API.
   * @param namespace Namespace that owns unqualified translation keys.
   * @param allowedNamespaces Explicit cross-plugin namespace dependencies.
   * @returns A scoped API with localized formatting and namespace-aware subscriptions.
   */
  createScopedApi(
    namespace: string,
    allowedNamespaces: readonly string[] = [],
  ): ScopedI18nApi {
    const registry = this;

    const normalizedNamespace = namespace.trim();

    const requiredNamespaces = uniqueNamespaces([
      normalizedNamespace,
      ...allowedNamespaces,
      ...SHARED_I18N_NAMESPACES,
    ]);

    let scopedRevision = 0;
    let scopedSignature = registry.#scopeSignature(requiredNamespaces);

    const currentScopedRevision = () => {
      const nextSignature = registry.#scopeSignature(requiredNamespaces);

      if (nextSignature !== scopedSignature) {
        scopedSignature = nextSignature;
        scopedRevision += 1;
      }

      return scopedRevision;
    };

    const format = createScopedFormatApi(() => registry.locale);

    return {
      get locale() {
        return registry.locale;
      },

      get defaultLocale() {
        return registry.defaultLocale;
      },

      namespace: normalizedNamespace,

      get revision() {
        return currentScopedRevision();
      },

      t(reference, values) {
        return registry.translate(
          normalizedNamespace,
          reference,
          values,
          allowedNamespaces,
        );
      },

      format,

      formatDate(value, options) {
        return format.date(value, options);
      },

      formatNumber(value, options) {
        return format.number(value, options);
      },

      formatCurrency(value, currency, options) {
        return format.currency(value, currency, options);
      },

      currencyName(currency) {
        try {
          const DisplayNames = (
            Intl as unknown as {
              DisplayNames?: new (
                locales: string | string[],
                options: {
                  type: "currency";
                },
              ) => {
                of(code: string): string | undefined;
              };
            }
          ).DisplayNames;

          return DisplayNames
            ? (new DisplayNames(registry.locale, {
                type: "currency",
              }).of(currency) ?? currency)
            : currency;
        } catch {
          return currency;
        }
      },

      ensureReady(signal) {
        return registry.ensureNamespaces(requiredNamespaces, signal);
      },

      isReady() {
        return requiredNamespaces.every((item) =>
          registry.isNamespaceLoaded(item),
        );
      },

      subscribe(listener) {
        let observedRevision = currentScopedRevision();

        return registry.subscribe(() => {
          const nextRevision = currentScopedRevision();

          if (nextRevision === observedRevision) {
            return;
          }

          observedRevision = nextRevision;
          listener();
        });
      },
    };
  }

  /**
   * Resolves and formats a translation against the active runtime and embedded catalogs.
   * @param currentNamespace Namespace owning unqualified local keys.
   * @param reference Local, shared, or explicit translation reference.
   * @param values ICU interpolation values.
   * @param allowedNamespaces Explicit cross-plugin namespace dependencies.
   * @returns The formatted translation or the original reference when no usable message is available.
   */
  translate(
    currentNamespace: string,
    reference: string,
    values?: TranslationValues,
    allowedNamespaces: readonly string[] = [],
  ): string {
    let resolved;

    try {
      resolved = resolveTranslationReference(reference, currentNamespace);
    } catch {
      return reference;
    }

    if (
      !canAccessNamespace(
        currentNamespace,
        resolved.namespace,
        allowedNamespaces,
      )
    ) {
      this.#emit({
        code: "i18n_namespace_forbidden",
        level: "error",
        message: `Namespace '${resolved.namespace}' is not declared as an i18n dependency of '${currentNamespace}'.`,
        locale: this.#locale,
        namespace: resolved.namespace,
        key: resolved.key,
        details: {
          currentNamespace,
        },
      });

      return reference;
    }

    const effectiveValues =
      resolved.namespace === "terms" && values?.count === undefined
        ? { ...(values ?? {}), count: 1 }
        : values;

    const remoteDictionary = this.#messages.get(resolved.namespace);

    const remoteMessage = remoteDictionary?.[resolved.key];

    if (remoteMessage !== undefined) {
      return this.#formatMessage(
        remoteMessage,
        this.#locale,
        resolved.namespace,
        resolved.key,
        effectiveValues,
      );
    }

    const embedded = this.#findEmbeddedMessage(
      resolved.namespace,
      resolved.key,
    );

    if (embedded) {
      /**
       * If the runtime namespace was successfully loaded
       * but omitted a host-owned key, expose that as a
       * diagnostic while still keeping the UI alive.
       */
      if (this.#loader && this.#loadedNamespaces.has(resolved.namespace)) {
        this.#emit({
          code: "i18n_missing_message",
          level: "warning",
          message: `Missing runtime translation '${resolved.namespace}:${resolved.key}'; using embedded fallback.`,
          locale: this.#locale,
          namespace: resolved.namespace,
          key: resolved.key,
          details: {
            currentNamespace,
            fallbackSource: "embedded",
            fallbackLocale: embedded.locale,
          },
        });
      }

      return this.#formatMessage(
        embedded.message,
        embedded.locale,
        resolved.namespace,
        resolved.key,
        effectiveValues,
      );
    }

    this.#emit({
      code: "i18n_missing_message",
      level: "warning",
      message: `Missing translation '${resolved.namespace}:${resolved.key}'.`,
      locale: this.#locale,
      namespace: resolved.namespace,
      key: resolved.key,
      details: {
        currentNamespace,

        namespaceLoaded: this.isNamespaceLoaded(resolved.namespace),

        localeFallbackChain: this.#embeddedLocaleChain(),
      },
    });

    return resolved.explicit ? reference : resolved.key;
  }

  #formatMessage(
    message: string,
    messageLocale: string,
    namespace: string,
    key: string,
    values?: TranslationValues,
  ): string {
    try {
      return formatIcuMessage(message, messageLocale, values);
    } catch (error) {
      this.#emit({
        code: "i18n_format_failed",
        level: "error",
        message: `Failed to format '${namespace}:${key}'.`,
        locale: this.#locale,
        namespace,
        key,
        details: {
          messageLocale,
          error: serializeError(error),
          values: safeValueShape(values),
        },
      });

      return message;
    }
  }

  #findEmbeddedMessage(namespace: string, key: string): EmbeddedMessage | null {
    for (const locale of this.#embeddedLocaleChain()) {
      const dictionary = this.#embeddedCatalogs.get(locale)?.get(namespace);

      const message = dictionary?.[key];

      if (message !== undefined) {
        return {
          message,
          locale,
        };
      }
    }

    return null;
  }

  #hasEmbeddedNamespace(namespace: string): boolean {
    return this.#embeddedLocaleChain().some(
      (locale) => this.#embeddedCatalogs.get(locale)?.has(namespace) ?? false,
    );
  }

  #embeddedLocaleChain(): string[] {
    return Array.from(
      new Set([
        ...localeChain(this.#locale, this.#defaultLocale),

        /**
         * Always retain the application's compiled
         * fallback regardless of the runtime's host context
         * default.
         */
        ...localeChain(
          this.#embeddedDefaultLocale,
          this.#embeddedDefaultLocale,
        ),
      ]),
    );
  }

  #resetRemoteState(): void {
    this.#messages.clear();

    this.#loadedNamespaces.clear();

    this.#loadingNamespaces.clear();

    this.#bundleRevision = "";

    this.#generation += 1;
    this.#environmentRevision += 1;
  }

  #scopeSignature(namespaces: readonly string[]): string {
    return [
      this.#environmentRevision,
      ...namespaces.map(
        (namespace) =>
          `${namespace}:${this.#namespaceRevisions.get(namespace) ?? 0}`,
      ),
    ].join("|");
  }

  #emit(diagnostic: I18nDiagnostic): void {
    this.#diagnosticSink?.(diagnostic);
  }

  #bump(): void {
    this.#revision += 1;

    for (const listener of this.#listeners) {
      listener();
    }
  }
}

function uniqueNamespaces(namespaces: readonly string[]): string[] {
  return Array.from(
    new Set(namespaces.map((value) => value.trim()).filter(Boolean)),
  );
}

function normalizeSupportedLocales(
  locales: readonly string[],
  defaultLocale: string,
): string[] {
  const values = Array.from(
    new Set(
      locales
        .map((locale) => normalizeLocale(locale) ?? locale.trim())
        .filter(Boolean),
    ),
  );

  if (!values.includes(defaultLocale)) {
    values.push(defaultLocale);
  }

  return values;
}

function normalizeEmbeddedCatalogs(
  catalogs: EmbeddedI18nCatalogs,
): Map<string, Map<string, MessageDictionary>> {
  const normalized = new Map<string, Map<string, MessageDictionary>>();

  for (const [rawLocale, namespaces] of Object.entries(catalogs)) {
    const locale = normalizeLocale(rawLocale) ?? rawLocale.trim();

    if (!locale) {
      continue;
    }

    const target = new Map<string, MessageDictionary>();

    for (const [rawNamespace, messages] of Object.entries(namespaces)) {
      const namespace = rawNamespace.trim();

      if (!namespace) {
        continue;
      }

      target.set(namespace, messages);
    }

    normalized.set(locale, target);
  }

  return normalized;
}

function performanceNow(): number {
  return typeof performance !== "undefined" ? performance.now() : Date.now();
}

function serializeError(error: unknown): Record<string, unknown> {
  if (error instanceof Error) {
    return {
      name: error.name,
      message: error.message,
      stack: error.stack,
    };
  }

  return {
    message: String(error),
  };
}

function safeValueShape(
  values?: TranslationValues,
): Record<string, string> | undefined {
  if (!values) {
    return undefined;
  }

  return Object.fromEntries(
    Object.entries(values).map(([key, value]) => [
      key,
      Array.isArray(value) ? "array" : typeof value,
    ]),
  );
}
