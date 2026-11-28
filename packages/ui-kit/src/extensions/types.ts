import type {
  ExtensionContractDefinition,
  ExtensionSurface,
  PluginExtensionSurfacePoint,
} from "@plugmatica/semantic-contracts";
import type { ReactNode } from "react";

/**
 * Public identity/runtime-context controls shared by semantic UI-kit components.
 *
 * Semantic components are extension surfaces by construction. `extension` is
 * only a stable compile-time identity override. Components with different
 * semantic purposes require different public identities. Repeated runtime
 * instances of the same semantic purpose use `instanceKey` while keeping one
 * public manifest target; `extensionContext` is forwarded to contribution and
 * operation contexts without affecting identity.
 */
export type SemanticExtensionProps = {
  /** Semantic extension key used to bind extension contributions to this component surface. */
  extension?: string;
  /** Stable instance identifier used to distinguish multiple instances of the same extension-enabled surface. */
  instanceKey?: string;
  /** Context value made available to extension contributions rendered by this component. */
  extensionContext?: unknown;
};

export type UiExtensionSurfaceDescriptor = {
  surface: ExtensionSurface;
  surfaceKey: string;
  component: string;
  contract: ExtensionContractDefinition;
  points: readonly PluginExtensionSurfacePoint[];
  operations: readonly string[];
  metadata?: Record<string, unknown>;
};

export type RuntimeExtensionIdentity = {
  /** Stable compile-time/public manifest target. */
  surfaceKey: string;
  /** Concrete mounted instance, never part of target matching. */
  instanceKey?: string;
  /** Runtime-only host/owner context for this mounted instance. */
  extensionContext?: unknown;
};

export type UiExtensionRenderRequest<TPayload = unknown> =
  RuntimeExtensionIdentity & {
    surface: ExtensionSurface;
    point: string;
    /** Supplied automatically by official UI-kit components. */
    surfaceDescriptor?: UiExtensionSurfaceDescriptor;
    payload?: TPayload;
    active?: boolean;
    routePath?: string | null;
    loadingFallback?: ReactNode;
    emptyFallback?: ReactNode;
    errorFallback?: (error: Error) => ReactNode;
    className?: string;
    itemClassName?: string;
  };

export type UiExtensionRenderOptions = Pick<
  UiExtensionRenderRequest,
  | "active"
  | "routePath"
  | "loadingFallback"
  | "emptyFallback"
  | "errorFallback"
  | "className"
  | "itemClassName"
>;

export type UiExtensionResolveRequest<TPayload = unknown> =
  RuntimeExtensionIdentity & {
    surface: ExtensionSurface;
    point: string;
    /**
     * Opt-in for host surfaces that supply their own React error boundary and
     * need to restore their native editor/presentation on a render failure.
     * The plugin runtime provider still wraps the contribution. Defaults to
     * isolate, preserving ordinary extension-level error isolation.
     */
    renderErrorPolicy?: "isolate" | "bubble";
    /** Supplied automatically by official UI-kit components. */
    surfaceDescriptor?: UiExtensionSurfaceDescriptor;
    payload?: TPayload;
    active?: boolean;
    routePath?: string | null;
    /** Cancel contribution resolution when the owning instance becomes stale. */
    signal?: AbortSignal;
  };

export type UiResolvedContribution<TContribution = unknown> = {
  id: string;
  extensionKey: string;
  sourcePluginIdentifier: string;
  order: number;
  label?: string | null;
  contribution: TContribution;
};

export type UiExtensionOperationRequest<
  TPayload = unknown,
  TResult = unknown,
> = RuntimeExtensionIdentity & {
  surface: ExtensionSurface;
  operation: string;
  /** Supplied automatically by official UI-kit components. */
  surfaceDescriptor?: UiExtensionSurfaceDescriptor;
  payload: TPayload;
  execute: (payload: TPayload) => TResult | Promise<TResult>;
  signal?: AbortSignal;
};

export type UiExtensionOperationStatus = "completed" | "cancelled";
export type UiExtensionOperationExecution = "owner" | "replacement" | "none";

/** Canonical extension-aware operation result. */
export type UiExtensionOperationResult<TResult = unknown> = Readonly<{
  status: UiExtensionOperationStatus;
  execution: UiExtensionOperationExecution;
  result: TResult | undefined;
}>;

export type UiExtensionEventRequest<TPayload = unknown> = {
  event: string;
  payload: TPayload;
  signal?: AbortSignal;
};

export type UiExtensionProviderRequest<TRequest = unknown> = {
  provider: string;
  request: TRequest;
  signal?: AbortSignal;
};

export type UiExtensionDiagnosticRequest = RuntimeExtensionIdentity & {
  surface: ExtensionSurface;
  action: string;
  message: string;
  point?: string;
  details?: Record<string, unknown>;
};

/** Runtime bridge supplied by plugin-sdk. */
export type UiExtensionRuntime = {
  readonly ownerPluginIdentifier?: string;
  registerSurface(
    descriptor: UiExtensionSurfaceDescriptor,
  ): (() => void) | void;
  renderUi<TPayload = unknown>(
    request: UiExtensionRenderRequest<TPayload>,
  ): ReactNode;
  resolveUi<TContribution = unknown, TPayload = unknown>(
    request: UiExtensionResolveRequest<TPayload>,
  ): Promise<UiResolvedContribution<TContribution>[]>;
  runOperation<TPayload = unknown, TResult = unknown>(
    request: UiExtensionOperationRequest<TPayload, TResult>,
  ): Promise<UiExtensionOperationResult<TResult>>;
  emitEvent<TPayload = unknown>(
    request: UiExtensionEventRequest<TPayload>,
  ): Promise<void>;
  resolveProviders<TRequest = unknown, TValue = unknown>(
    request: UiExtensionProviderRequest<TRequest>,
  ): Promise<TValue[]>;
  reportDiagnostic?(request: UiExtensionDiagnosticRequest): void;
};

export type ExtensionPlacement = { before?: string; after?: string };
export type OrderedOwnerItem<TValue> = {
  key: string;
  order: number;
  priority?: number;
  value: TValue;
};
export type OrderedExtensionItem<TValue> = {
  key: string;
  order: number;
  priority?: number;
  placement?: ExtensionPlacement;
  value: TValue;
};

export class UiExtensionValidationError extends Error {
  readonly issues: readonly { field: string; message: string; code?: string }[];
  constructor(
    issues: readonly { field: string; message: string; code?: string }[],
  ) {
    super("Extension validation failed.");
    this.name = "UiExtensionValidationError";
    this.issues = issues;
  }
}
