import {
  RESERVED_I18N_NAMESPACES,
  SHARED_I18N_NAMESPACES,
  type TranslationReference,
} from "./types";

const reserved = new Set<string>(RESERVED_I18N_NAMESPACES);
const shared = new Set<string>(SHARED_I18N_NAMESPACES);
const LEGACY_SHARED_NAMESPACES = new Set(["core", "ui", "term"]);

/**
 * Checks whether a namespace is owned by the Plugmatica host.
 * @param namespace Namespace name to test.
 * @returns `true` when the namespace is reserved.
 */
export function isReservedI18nNamespace(namespace: string): boolean {
  return reserved.has(namespace.trim());
}

/**
 * Checks whether plugins may reference a namespace through shared `$namespace.key` syntax.
 * @param namespace Namespace name to test.
 * @returns `true` when the namespace is a public shared catalog.
 */
export function isSharedI18nNamespace(namespace: string): boolean {
  return shared.has(namespace.trim());
}

/**
 * Parses a local, shared, or explicit cross-namespace translation reference.
 * @param reference Translation reference supplied to `t()`.
 * @param currentNamespace Namespace that owns unqualified local keys.
 * @returns The normalized namespace/key reference and its reference kind.
 */
export function resolveTranslationReference(
  reference: string,
  currentNamespace: string,
): TranslationReference {
  const normalized = reference.trim();
  if (!normalized) {
    throw new Error("Translation reference cannot be empty.");
  }

  if (normalized.startsWith("$")) {
    const dot = normalized.indexOf(".");
    if (dot < 2 || dot === normalized.length - 1) {
      throw new Error(
        `Invalid shared translation reference '${reference}'. Use '$common.<key>' or '$terms.<key>'.`,
      );
    }
    const namespace = normalized.slice(1, dot);
    const key = normalized.slice(dot + 1).trim();
    if (!isSharedI18nNamespace(namespace)) {
      throw new Error(
        `Unknown shared i18n namespace '$${namespace}'. Use '$common' or '$terms'.`,
      );
    }
    validateTranslationKey(key);
    return { namespace, key, explicit: true, shared: true };
  }

  const separator = normalized.indexOf(":");
  if (separator < 0) {
    validateLocalTranslationKey(normalized);
    return {
      namespace: currentNamespace,
      key: normalized,
      explicit: false,
      shared: false,
    };
  }

  const namespace = normalized.slice(0, separator).trim();
  const key = normalized.slice(separator + 1).trim();

  if (!namespace || !key) {
    throw new Error(`Invalid translation reference '${reference}'.`);
  }
  if (LEGACY_SHARED_NAMESPACES.has(namespace)) {
    const replacement =
      namespace === "term" ? `$terms.${key}` : `$common.${key}`;
    throw new Error(
      `Legacy shared translation reference '${reference}' is no longer supported. Use '${replacement}'.`,
    );
  }
  validateTranslationKey(key);
  return { namespace, key, explicit: true, shared: false };
}

/**
 * Validates that a plugin-local key does not use reserved syntax or namespaces.
 * @param key Local translation key to validate.
 */
export function validateLocalTranslationKey(key: string): void {
  const normalized = key.trim();
  validateTranslationKey(normalized);
  if (normalized.startsWith("$")) {
    throw new Error(
      `Local translation key '${key}' cannot start with '$'; '$' is reserved for shared references.`,
    );
  }
  for (const namespace of RESERVED_I18N_NAMESPACES) {
    if (normalized === namespace || normalized.startsWith(`${namespace}.`)) {
      const hint = isSharedI18nNamespace(namespace)
        ? `Use '$${namespace}.<key>' for the shared catalog.`
        : `The '${namespace}' namespace is host-owned and cannot be used as a local key prefix.`;
      throw new Error(
        `Local translation key '${key}' starts with reserved prefix '${namespace}'. ${hint}`,
      );
    }
  }
}

function validateTranslationKey(key: string): void {
  if (!key.trim()) throw new Error("Translation key cannot be empty.");
  if (key.includes(":")) {
    throw new Error(`Translation key '${key}' cannot contain ':'.`);
  }
}

/**
 * Checks whether a scoped API may read a requested namespace.
 * @param currentNamespace Namespace that owns the scoped API.
 * @param requestedNamespace Namespace referenced by the message lookup.
 * @param allowedNamespaces Explicit cross-plugin namespace dependencies.
 * @returns `true` when access is allowed by local/shared/dependency rules.
 */
export function canAccessNamespace(
  currentNamespace: string,
  requestedNamespace: string,
  allowedNamespaces: readonly string[],
): boolean {
  if (requestedNamespace === currentNamespace) return true;
  if (isSharedI18nNamespace(requestedNamespace)) return true;
  return allowedNamespaces.includes(requestedNamespace);
}
