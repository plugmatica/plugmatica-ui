import type {
  ExtensionContractDefinition,
  ExtensionSurface,
  PluginExtensionSurfacePoint,
} from "@plugmatica/semantic-contracts";
import * as React from "react";

import { cn } from "../../foundations/lib/cn";
import {
  ExtensionOwnerProvider,
  ExtensionRegion,
  createExtensionOwner,
  type SemanticExtensionProps,
  useRegisterExtensionSurface,
  useSemanticExtension,
  useUiExtensionRuntime,
} from "../../extensions";
import type { CompiledExtensionCarrier } from "../../extensions/compiledMetadata";
import { resolveSemanticComponentRuntime } from "../../extensions/semanticComponent";

export type ExtensionBoundaryFallbackProps = { error: Error };
export type ExtensionBoundaryProps = {
  children: React.ReactNode;
  fallback?: (props: ExtensionBoundaryFallbackProps) => React.ReactNode;
  onError?: (error: Error, info: React.ErrorInfo) => void;
  resetKey?: React.Key;
  className?: string;
};
type ExtensionBoundaryState = { error: Error | null };

/** Predictable non-blocking fallback for lazy extension content. */
export function ExtensionLoadingState({
  label = "Loading extension content…",
  className,
}: {
  label?: string;
  className?: string;
}) {
  return (
    <span
      role="status"
      aria-live="polite"
      className={cn("pm-extension-loading", className)}
    >
      {label}
    </span>
  );
}

/** Consistent isolated failure UI for third-party contributions. */
export function ExtensionErrorState({
  error,
  className,
}: {
  error: Error;
  className?: string;
}) {
  return (
    <div role="alert" className={cn("pm-extension-boundary-error", className)}>
      Extension failed: {error.message}
    </div>
  );
}

/** Isolates third-party UI failures from the owner component tree. */
export class ExtensionBoundary extends React.Component<
  ExtensionBoundaryProps,
  ExtensionBoundaryState
> {
  state: ExtensionBoundaryState = { error: null };
  static getDerivedStateFromError(error: Error): ExtensionBoundaryState {
    return { error };
  }
  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    this.props.onError?.(error, info);
  }
  componentDidUpdate(previousProps: ExtensionBoundaryProps): void {
    if (previousProps.resetKey !== this.props.resetKey && this.state.error) {
      this.setState({ error: null });
    }
  }
  render(): React.ReactNode {
    const { error } = this.state;
    if (!error) return this.props.children;
    if (this.props.fallback) return this.props.fallback({ error });
    return (
      <ExtensionErrorState error={error} className={this.props.className} />
    );
  }
}

export type ExtensionSlotProps = SemanticExtensionProps & {
  payload?: unknown;
  className?: string;
  emptyFallback?: React.ReactNode;
};

export function ExtensionSlot(forwardedProps: ExtensionSlotProps) {
  const resolvedProps = forwardedProps as ExtensionSlotProps &
    CompiledExtensionCarrier;
  const runtime = resolveSemanticComponentRuntime(resolvedProps, "slot");
  const {
    extension: _extension,
    instanceKey: _instanceKey,
    extensionContext: _extensionContext,
    __pmExtension: _compiledExtension,
    payload,
    className,
    emptyFallback = null,
  } = resolvedProps;
  const scope = useSemanticExtension({
    surface: "slot",
    extensionKey: runtime.extensionKey ?? undefined,
    instanceKey: runtime.instanceKey,
    extensionContext: runtime.extensionContext,
    component: "ExtensionSlot",
  });

  return (
    <ExtensionOwnerProvider owner={scope.owner}>
      <div className={className} {...scope.dataAttributes}>
        {scope.enabled
          ? scope.render("content", payload, { emptyFallback })
          : emptyFallback}
      </div>
    </ExtensionOwnerProvider>
  );
}

export type ExtensionSlotContainerProps = SemanticExtensionProps & {
  title?: React.ReactNode;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  payload?: unknown;
  className?: string;
  children?: React.ReactNode;
};

export function ExtensionSlotContainer(
  forwardedProps: ExtensionSlotContainerProps,
) {
  const resolvedProps = forwardedProps as ExtensionSlotContainerProps &
    CompiledExtensionCarrier;
  const runtime = resolveSemanticComponentRuntime(
    resolvedProps,
    "slot_container",
  );
  const {
    extension: _extension,
    instanceKey: _instanceKey,
    extensionContext: _extensionContext,
    __pmExtension: _compiledExtension,
    title,
    description,
    actions,
    payload,
    className,
    children,
  } = resolvedProps;
  const scope = useSemanticExtension({
    surface: "slot_container",
    extensionKey: runtime.extensionKey ?? undefined,
    instanceKey: runtime.instanceKey,
    extensionContext: runtime.extensionContext,
    component: "ExtensionSlotContainer",
  });
  const resolvedPayload = payload ?? { title, description };

  return (
    <ExtensionOwnerProvider owner={scope.owner}>
      <section
        className={cn("pm-extension-slot", className)}
        {...scope.dataAttributes}
      >
        {title != null || description != null || actions != null ? (
          <header className="pm-extension-slot-header">
            <div>
              {title != null ? (
                <h3 className="pm-extension-slot-title">{title}</h3>
              ) : null}
              {description != null ? (
                <p className="pm-extension-slot-description">{description}</p>
              ) : null}
            </div>
            {actions != null ? (
              <div className="pm-extension-slot-actions">{actions}</div>
            ) : null}
          </header>
        ) : null}
        <div className="pm-extension-slot-content">
          {children}
          {scope.enabled ? scope.render("content", resolvedPayload) : null}
        </div>
      </section>
    </ExtensionOwnerProvider>
  );
}

/** Escape hatch for application-specific contracts. */
export function CustomExtensionSurface({
  extensionKey,
  contract,
  points,
  operations = [],
  point,
  payload,
  className,
  children,
}: {
  extensionKey: string;
  contract: ExtensionContractDefinition;
  points: readonly PluginExtensionSurfacePoint[];
  operations?: readonly string[];
  point: string;
  payload?: unknown;
  className?: string;
  children?: React.ReactNode;
}) {
  const runtime = useUiExtensionRuntime();
  const descriptor = React.useMemo(
    () => ({
      surface: "custom" as ExtensionSurface,
      surfaceKey: extensionKey,
      component: "CustomExtensionSurface",
      contract,
      points,
      operations,
      metadata: { generated: false },
    }),
    [contract, extensionKey, operations, points],
  );
  useRegisterExtensionSurface(descriptor);
  const owner = React.useMemo(
    () =>
      createExtensionOwner("custom", extensionKey, "CustomExtensionSurface"),
    [extensionKey],
  );

  return (
    <ExtensionOwnerProvider owner={owner}>
      <div
        className={className}
        data-pm-extension-surface="custom"
        data-pm-extension-key={extensionKey}
        data-pm-extension-component="CustomExtensionSurface"
        data-pm-extension-contract={`${contract.id}@${contract.version}`}
        data-pm-extension-target-plugin={runtime.ownerPluginIdentifier}
        data-pm-extension-point={point}
      >
        {children}
        {runtime.renderUi({
          surface: "custom",
          surfaceKey: extensionKey,
          point,
          surfaceDescriptor: descriptor,
          payload,
        })}
      </div>
    </ExtensionOwnerProvider>
  );
}

export function ExtensionActionStrip({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("pm-extension-action-strip", className)}>{children}</div>
  );
}
export function ExtensionTabsHost({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("pm-extension-tabs-host", className)}>{children}</div>
  );
}
export function ExtensionPanelHost({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("pm-extension-panel-host", className)}>{children}</div>
  );
}
export function ExtensionSettingsSectionHost({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section className={cn("pm-extension-settings-host", className)}>
      {children}
    </section>
  );
}
export function ExtensionFieldHost({
  className,
  label,
  htmlFor,
  required,
  children,
}: {
  className?: string;
  label?: React.ReactNode;
  /** Set to the ID of the interactive control to make the visible label native. */
  htmlFor?: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("pm-extension-field-host", className)}>
      {label != null && label !== false ? (
        htmlFor ? (
          <label htmlFor={htmlFor} className="pm-extension-field-label">
            {label}
            {required ? <span aria-hidden="true"> *</span> : null}
          </label>
        ) : (
          <span className="pm-extension-field-label">
            {label}
            {required ? <span aria-hidden="true"> *</span> : null}
          </span>
        )
      ) : null}
      <div className="pm-extension-field-body">{children}</div>
    </div>
  );
}
