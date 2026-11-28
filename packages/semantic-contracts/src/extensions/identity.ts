import type {
  PluginExtensionEvent,
  PluginExtensionProvider,
  PluginExtensionSurface,
} from "../entities/extension";
import type { ExtensionSurface } from "../enums/extension";

/**
 * Public identities are semantic ABI. These brands document intent without
 * changing the wire representation, which remains a string.
 */
declare const extensionIdentityBrand: unique symbol;

type BrandedIdentity<TName extends string> = string & {
  readonly [extensionIdentityBrand]: TName;
};

/**
 * Runtime-only identifier assigned to a resolved contribution instance.
 * @category Extension identity
 */
export type RuntimeContributionId = BrandedIdentity<"runtime-contribution-id">;
/**
 * Public key identifying an extension-aware surface.
 * @category Extension identity
 */
export type ExtensionSurfaceKey = BrandedIdentity<"surface-key">;
/**
 * Public key identifying a contribution authored by a consuming plugin.
 * @category Extension identity
 */
export type ExtensionContributionKey = BrandedIdentity<"contribution-key">;
/**
 * Public operation name exposed by a surface contract.
 * @category Extension identity
 */
export type ExtensionOperationKey = BrandedIdentity<"operation-key">;
/**
 * Public point name exposed by a surface contract.
 * @category Extension identity
 */
export type ExtensionPointKey = BrandedIdentity<"point-key">;
/**
 * Developer-facing static override used by the `extension` escape hatch.
 * @category Extension identity
 */
export type ExplicitExtensionName = BrandedIdentity<"explicit-extension-name">;

/**
 * Shared shape for future semantic UI-kit components.
 * @category Extension identity
 */
export type ExtensionOverrideProps = {
  /** Optional static developer override for the public extension identity. */
  readonly extension?: string | null;
};

/**
 * Accepted input forms for an extension identity scope.
 * @category Extension identity
 */
export type ExtensionScopeInput = string | readonly string[] | null | undefined;

/**
 * Normalized semantic scope used to compose public extension identities.
 * @category Extension identity
 */
export type ExtensionScope = {
  /** Normalized identity segments that make up the semantic scope. */
  readonly segments: readonly string[];
};

/**
 * Static-analysis result for a possible extension identity value.
 * @category Extension identity
 */
export type ExtensionIdentityCandidate =
  | { readonly state: "absent" }
  | { readonly state: "dynamic"; readonly expression?: string }
  | { readonly state: "static"; readonly value: string };

/**
 * Source that supplied the final public extension identity.
 * @category Extension identity
 */
export type ExtensionIdentitySource = "explicit" | "semantic" | "scope";

/**
 * Inputs accepted by the stateless public extension identity resolver.
 * @category Extension identity
 */
export type ExtensionIdentityRequest = {
  /** Enclosing semantic scope, for example `customer.detail.form`. */
  readonly scope?: ExtensionScopeInput;
  /** Static developer override from the public `extension` prop. */
  readonly explicit?: ExtensionIdentityCandidate;
  /** Stable semantic identity already present in source, e.g. field name. */
  readonly semantic?: ExtensionIdentityCandidate;
  /**
   * Allows the component to reuse the enclosing scope when that scope already
   * represents the exact public surface. This is deliberately opt-in because
   * silently reusing a parent scope is ambiguous for normal child surfaces.
   */
  readonly allowEnclosingScope?: boolean;
};

/**
 * Normalized public identity produced by extension identity derivation.
 * @category Extension identity
 */
export type DerivedExtensionIdentity = {
  /** Final scope-qualified public extension key. */
  readonly key: ExtensionSurfaceKey;
  /** Normalized scope used during derivation. */
  readonly scope: ExtensionScope;
  /** Input source that supplied the local identity. */
  readonly source: ExtensionIdentitySource;
  /** Normalized local identity before scope composition, or null when the enclosing scope is reused. */
  readonly localIdentity: string | null;
};

/**
 * Stable error codes emitted by extension identity validation.
 * @category Extension identity
 */
export type ExtensionIdentityErrorCode =
  | "dynamic_explicit_identity"
  | "dynamic_semantic_identity"
  | "invalid_identity"
  | "ambiguous_identity"
  | "duplicate_identity";

/**
 * Error raised when a stable public extension identity cannot be derived.
 * @category Extension identity
 */
export class ExtensionIdentityError extends Error {
  /** Stable machine-readable reason for the identity failure. */
  readonly code: ExtensionIdentityErrorCode;
  /** Optional offending identity value or expression. */
  readonly value?: string;

  constructor(
    code: ExtensionIdentityErrorCode,
    message: string,
    value?: string,
  ) {
    super(message);
    this.name = "ExtensionIdentityError";
    this.code = code;
    this.value = value;
  }
}

/**
 * Diagnostic/source metadata is intentionally separate from public identity.
 * None of these fields may participate in identity derivation.
 * @category Extension identity
 */
export type ExtensionSourceMetadata = {
  /** Source file associated with this diagnostic metadata. */
  readonly file?: string;
  /** One-based source line when available. */
  readonly line?: number;
  /** One-based source column when available. */
  readonly column?: number;
  /** Source offset when available. */
  readonly offset?: number;
  /** Human-readable label displayed for this extension source metadata. */
  readonly label?: string;
  /** Localization key associated with the source element, when available. */
  readonly translationKey?: string;
};

/**
 * Current-source contract for one extension-aware surface.
 * @category Extension identity
 */
export type CurrentExtensionSurfaceContract = Pick<
  PluginExtensionSurface,
  "surface" | "contract"
> & {
  /** Stable key identifying this current extension surface contract. */
  readonly key: ExtensionSurfaceKey;
  /** Contribution points exposed by this current extension surface contract. */
  readonly points: readonly {
    readonly key: ExtensionPointKey;
    readonly multiple: boolean;
    readonly ownerAnchors?: readonly string[];
    readonly ownerAnchorsComplete?: boolean;
  }[];
  /** Operations exposed by this current extension surface contract. */
  readonly operations: readonly ExtensionOperationKey[];
};

/**
 * Current-source contract for one extension event.
 * @category Extension identity
 */
export type CurrentExtensionEventContract = Pick<
  PluginExtensionEvent,
  "contract" | "multiple"
> & {
  /** Stable key identifying this current extension event contract. */
  readonly key: ExtensionSurfaceKey;
};

/**
 * Current-source contract for one extension provider.
 * @category Extension identity
 */
export type CurrentExtensionProviderContract = Pick<
  PluginExtensionProvider,
  "contract" | "multiple"
> & {
  /** Stable key identifying this current extension provider contract. */
  readonly key: ExtensionSurfaceKey;
};

/**
 * The deterministic public extension API derived from current source only.
 * Historical baselines are intentionally absent from this type and API.
 * @category Extension identity
 */
export type CurrentExtensionContract = {
  /** Current-source extension surfaces exposed by the plugin. */
  readonly surfaces: readonly CurrentExtensionSurfaceContract[];
  /** Current-source extension events exposed by the plugin. */
  readonly events: readonly CurrentExtensionEventContract[];
  /** Current-source extension providers exposed by the plugin. */
  readonly providers: readonly CurrentExtensionProviderContract[];
};

/**
 * Reusable candidate representing the absence of an explicit or semantic extension identity.
 * @category Extension identity
 */
export const absentExtensionIdentity = {
  state: "absent",
} as const satisfies ExtensionIdentityCandidate;

/**
 * Represent a statically known extension identity candidate.
 * @category Extension identity
 * @param value Statically known local identity value.
 * @returns A statically resolved identity candidate.
 */
export function staticExtensionIdentity(
  value: string,
): ExtensionIdentityCandidate {
  return { state: "static", value };
}

/**
 * Represent an extension identity expression that cannot be resolved statically.
 * @category Extension identity
 * @param expression Optional source expression recorded for diagnostics.
 * @returns A dynamic identity candidate for compiler diagnostics.
 */
export function dynamicExtensionIdentity(
  expression?: string,
): ExtensionIdentityCandidate {
  return expression ? { state: "dynamic", expression } : { state: "dynamic" };
}

/**
 * Normalize string or segment input into an extension identity scope.
 * @category Extension identity
 * @param input Scope string, segments, or empty value to normalize.
 * @returns The normalized scope segments.
 */
export function createExtensionScope(
  input: ExtensionScopeInput,
): ExtensionScope {
  if (input == null || input === "") {
    return { segments: [] };
  }

  const raw = typeof input === "string" ? [input] : input;
  const segments = raw.flatMap((part) => splitIdentity(part));
  return { segments };
}

/** Always composes `identity` relative to `scope`. */
/**
 * @category Extension identity
 * @param scope Enclosing semantic scope for the identity.
 * @param identity Local identity to append to the normalized scope.
 * @returns The normalized, scope-qualified public extension key.
 */
export function composeExtensionPublicKey(
  scope: ExtensionScopeInput,
  identity: string,
): ExtensionSurfaceKey {
  const parent = createExtensionScope(scope);
  const local = splitIdentity(identity);
  return asSurfaceKey([...parent.segments, ...local].join("."));
}

/**
 * Compatibility helper for existing explicit `extensionKey`/`actionKey` APIs:
 * a dotted key is treated as already-qualified, while a single segment is
 * scoped. New semantic derivation should use `composeExtensionPublicKey`.
 */
/**
 * @category Extension identity
 * @param scope Enclosing semantic scope used for unqualified keys.
 * @param key Compatibility extension key to resolve.
 * @returns The normalized public extension key.
 */
export function resolveQualifiedExtensionPublicKey(
  scope: ExtensionScopeInput,
  key: string,
): ExtensionSurfaceKey {
  const normalized = normalizePublicIdentity(key);
  if (normalized.includes(".")) {
    return asSurfaceKey(normalized);
  }
  return composeExtensionPublicKey(scope, normalized);
}

/**
 * Canonical stateless identity resolver.
 *
 * Precedence is explicit override -> semantic identity -> exact enclosing
 * scope -> error. No baseline, registry, filesystem, line number, label or
 * runtime state is accepted by this function.
 */
/**
 * @category Extension identity
 * @param request Explicit, semantic, and enclosing-scope identity candidates.
 * @returns The derived public key, normalized scope, source, and local identity.
 */
export function derivePublicExtensionIdentity(
  request: ExtensionIdentityRequest,
): DerivedExtensionIdentity {
  const scope = createExtensionScope(request.scope);
  const explicit = request.explicit ?? absentExtensionIdentity;
  const semantic = request.semantic ?? absentExtensionIdentity;

  if (explicit.state === "dynamic") {
    throw new ExtensionIdentityError(
      "dynamic_explicit_identity",
      "The public `extension` override must be statically resolvable at build time.",
      explicit.expression,
    );
  }

  if (explicit.state === "static") {
    const local = normalizeExplicitExtensionName(explicit.value);
    return {
      key: composeExtensionPublicKey(scope.segments, local),
      scope,
      source: "explicit",
      localIdentity: local,
    };
  }

  if (semantic.state === "dynamic") {
    throw new ExtensionIdentityError(
      "dynamic_semantic_identity",
      "A semantic public extension identity must be statically resolvable at build time.",
      semantic.expression,
    );
  }

  if (semantic.state === "static") {
    const local = normalizePublicIdentity(semantic.value);
    return {
      key: composeExtensionPublicKey(scope.segments, local),
      scope,
      source: "semantic",
      localIdentity: local,
    };
  }

  if (request.allowEnclosingScope && scope.segments.length > 0) {
    return {
      key: asSurfaceKey(scope.segments.join(".")),
      scope,
      source: "scope",
      localIdentity: null,
    };
  }

  throw new ExtensionIdentityError(
    "ambiguous_identity",
    "A stable public extension identity cannot be inferred. Provide semantic source identity or a static `extension` override.",
  );
}

/**
 * Derives a declaration set without ever inventing numeric/hash suffixes.
 * Duplicate public identities are rejected as ambiguous ABI.
 */
/**
 * @category Extension identity
 * @param requests Identity requests to derive and verify for uniqueness.
 * @returns Derived identities in request order after uniqueness validation.
 */
export function deriveUniquePublicExtensionIdentities(
  requests: readonly ExtensionIdentityRequest[],
): readonly DerivedExtensionIdentity[] {
  const result = requests.map(derivePublicExtensionIdentity);
  const seen = new Set<string>();

  for (const identity of result) {
    if (seen.has(identity.key)) {
      throw new ExtensionIdentityError(
        "duplicate_identity",
        `Public extension identity '${identity.key}' is declared more than once. Add stable semantic identity or an explicit extension override instead of relying on generated suffixes.`,
        identity.key,
      );
    }
    seen.add(identity.key);
  }

  return result;
}

/**
 * Creates the ABI-only Current Extension Contract. Source/diagnostic metadata
 * is intentionally discarded and ordering is canonicalized.
 */
/**
 * @category Extension identity
 * @param input Current-source surfaces, events, and providers discovered for the plugin.
 * @returns The deterministic current-source extension contract.
 */
export function createCurrentExtensionContract(input: {
  readonly surfaces?: readonly PluginExtensionSurface[];
  readonly events?: readonly PluginExtensionEvent[];
  readonly providers?: readonly PluginExtensionProvider[];
}): CurrentExtensionContract {
  const surfaces = (input.surfaces ?? []).map((surface) => ({
    surface: surface.surface,
    key: asSurfaceKey(surface.key),
    contract: { ...surface.contract },
    points: surface.points
      .map((point) => ({
        key: asPointKey(point.key),
        multiple: point.multiple,
        ...(point.ownerAnchors && point.ownerAnchors.length > 0
          ? {
              ownerAnchors: [...new Set(point.ownerAnchors)].sort(
                (left, right) => left.localeCompare(right),
              ),
            }
          : {}),
        ...(point.ownerAnchorsComplete ? { ownerAnchorsComplete: true } : {}),
      }))
      .sort((left, right) => left.key.localeCompare(right.key)),
    operations: surface.operations
      .map(asOperationKey)
      .sort((left, right) => left.localeCompare(right)),
  }));

  assertUniqueSurfaceContracts(surfaces);

  const events = (input.events ?? [])
    .map((event) => ({
      key: asSurfaceKey(event.key),
      contract: { ...event.contract },
      multiple: event.multiple,
    }))
    .sort((left, right) => left.key.localeCompare(right.key));
  assertUniqueKeys(events, "event");

  const providers = (input.providers ?? [])
    .map((provider) => ({
      key: asSurfaceKey(provider.key),
      contract: { ...provider.contract },
      multiple: provider.multiple,
    }))
    .sort((left, right) => left.key.localeCompare(right.key));
  assertUniqueKeys(providers, "provider");

  surfaces.sort(
    (left, right) =>
      left.surface.localeCompare(right.surface) ||
      left.key.localeCompare(right.key),
  );

  return { surfaces, events, providers };
}

/**
 * Normalize and validate a public extension identity string.
 * @category Extension identity
 * @param value Public identity string to normalize and validate.
 * @returns The normalized public identity.
 */
export function normalizePublicIdentity(value: string): string {
  return splitIdentity(value).join(".");
}

/**
 * Explicit overrides follow a developer-facing lower-kebab naming convention.
 * Dots are allowed to express a relative semantic path; they never escape the
 * enclosing scope.
 */
/**
 * @category Extension identity
 * @param value Developer-supplied explicit extension name.
 * @returns The normalized explicit extension name.
 */
export function normalizeExplicitExtensionName(value: string): string {
  const normalized = normalizePublicIdentity(value);
  for (const segment of normalized.split(".")) {
    if (!/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(segment)) {
      throw new ExtensionIdentityError(
        "invalid_identity",
        `Explicit extension name '${value}' is invalid. Use lower-kebab segments such as 'summary' or 'billing-summary'.`,
        value,
      );
    }
  }
  return normalized;
}

function splitIdentity(value: string): string[] {
  const normalized = value.trim();
  if (!normalized) {
    throw invalidIdentity(value, "identity cannot be empty");
  }
  if (/\s/.test(normalized) || /[\u0000-\u001f\u007f]/.test(normalized)) {
    throw invalidIdentity(
      value,
      "whitespace and control characters are not allowed",
    );
  }

  const segments = normalized.split(".");
  for (const segment of segments) {
    if (!segment) {
      throw invalidIdentity(
        value,
        "empty dot-separated segments are not allowed",
      );
    }
    if (!/^[A-Za-z0-9][A-Za-z0-9_-]*$/.test(segment)) {
      throw invalidIdentity(
        value,
        `segment '${segment}' must contain only letters, digits, '_' or '-' and start with a letter or digit`,
      );
    }
  }
  return segments;
}

function invalidIdentity(
  value: string,
  reason: string,
): ExtensionIdentityError {
  return new ExtensionIdentityError(
    "invalid_identity",
    `Invalid public extension identity '${value}': ${reason}.`,
    value,
  );
}

function asSurfaceKey(value: string): ExtensionSurfaceKey {
  return normalizePublicIdentity(value) as ExtensionSurfaceKey;
}

function asPointKey(value: string): ExtensionPointKey {
  return normalizePublicIdentity(value) as ExtensionPointKey;
}

function asOperationKey(value: string): ExtensionOperationKey {
  return normalizePublicIdentity(value) as ExtensionOperationKey;
}

function assertUniqueSurfaceContracts(
  surfaces: readonly {
    readonly surface: ExtensionSurface;
    readonly key: ExtensionSurfaceKey;
  }[],
): void {
  const seen = new Set<string>();
  for (const surface of surfaces) {
    const identity = `${surface.surface}:${surface.key}`;
    if (seen.has(identity)) {
      throw new ExtensionIdentityError(
        "duplicate_identity",
        `Current Extension Contract contains duplicate surface '${identity}'.`,
        identity,
      );
    }
    seen.add(identity);
  }
}

function assertUniqueKeys(
  values: readonly { readonly key: ExtensionSurfaceKey }[],
  kind: "event" | "provider",
): void {
  const seen = new Set<string>();
  for (const value of values) {
    if (seen.has(value.key)) {
      throw new ExtensionIdentityError(
        "duplicate_identity",
        `Current Extension Contract contains duplicate ${kind} '${value.key}'.`,
        value.key,
      );
    }
    seen.add(value.key);
  }
}
