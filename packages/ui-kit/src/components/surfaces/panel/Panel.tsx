import * as React from "react";

import {
  ExtensionOwnerProvider,
  useSemanticExtension,
  type SemanticExtensionProps,
} from "../../../extensions";
import type { CompiledExtensionCarrier } from "../../../extensions/compiledMetadata";
import { resolveSemanticComponentRuntime } from "../../../extensions/semanticComponent";
import { cn } from "../../../foundations/lib/cn";
import {
  composeContent,
  hasRenderableNode,
} from "../../../foundations/lib/content";
import { ButtonPrimitive } from "../../ui/button/Button";
import { useUiI18n } from "../../../i18n";
import {
  SpatialExtensionGrid,
  resolveSpatialContent,
} from "../spatial/SpatialExtensionGrid";

type PanelVisualProps = {
  open?: boolean;
  className?: string;
  children?: React.ReactNode;
} & React.HTMLAttributes<HTMLElement>;

/** Presentational panel primitive with no extension identity. */
export const PanelPrimitive = React.forwardRef<HTMLElement, PanelVisualProps>(
  ({ open = true, className, children, ...props }, ref) => (
    <section
      ref={ref}
      className={cn("pm-panel", className)}
      data-open={open}
      {...props}
    >
      {children}
    </section>
  ),
);
PanelPrimitive.displayName = "PanelPrimitive";

export type PanelProps = SemanticExtensionProps &
  Omit<React.HTMLAttributes<HTMLElement>, "title"> & {
    /** Primary title content displayed by the panel. */
    title?: React.ReactNode;
    /** Action controls rendered in the panel header or action area. */
    actions?: React.ReactNode;
    /** Content rendered in the panel footer area. */
    footer?: React.ReactNode;
    /** Controlled open state for the panel. */
    open?: boolean;
    /** Called when the panel open state changes. */
    onOpenChange?: (open: boolean) => void | Promise<void>;
    /** Additional CSS class names applied to the panel root. */
    className?: string;
    /** Content rendered inside the panel. */
    children?: React.ReactNode;
  };

/** Semantic panel with a UI-kit-owned nine-zone spatial topology. */
export function Panel(forwardedProps: PanelProps) {
  const resolved = forwardedProps as PanelProps & CompiledExtensionCarrier;
  const runtime = resolveSemanticComponentRuntime(resolved, "panel");
  const {
    __pmExtension: _compiled,
    extension: _extension,
    instanceKey: _instanceKey,
    extensionContext: _extensionContext,
    title,
    actions,
    footer,
    open = true,
    onOpenChange,
    className,
    children,
    ...primitiveProps
  } = resolved;
  const scope = useSemanticExtension({
    surface: "panel",
    extensionKey: runtime.extensionKey,
    instanceKey: runtime.instanceKey,
    extensionContext: runtime.extensionContext,
    component: "Panel",
  });
  const payload = React.useMemo(
    () => ({
      open,
      instanceKey: runtime.instanceKey,
      context: runtime.extensionContext,
    }),
    [open, runtime.extensionContext, runtime.instanceKey],
  );
  const { t } = useUiI18n();
  const [pending, setPending] = React.useState(false);
  const pendingRef = React.useRef(false);
  const [error, setError] = React.useState<Error | null>(null);

  const changeOpen = React.useCallback(
    async (next: boolean) => {
      if (pendingRef.current) return;
      pendingRef.current = true;
      setPending(true);
      setError(null);
      try {
        await scope.runOperation(
          next ? "open" : "close",
          { open: next },
          async ({ open: resolvedOpen }) => onOpenChange?.(resolvedOpen),
        );
      } catch (value) {
        setError(value instanceof Error ? value : new Error(String(value)));
      } finally {
        pendingRef.current = false;
        setPending(false);
      }
    },
    [onOpenChange, scope],
  );

  if (!open && !onOpenChange) return null;

  const toggle = onOpenChange ? (
    <ButtonPrimitive
      type="button"
      disabled={pending}
      aria-expanded={open}
      onClick={() => void changeOpen(!open)}
    >
      {t(open ? "actions.close" : "actions.open")}
    </ButtonPrimitive>
  ) : null;
  const spatialContent = resolveSpatialContent(scope, payload, {
    "top.center": hasRenderableNode(title) ? (
      <h2 className="pm-panel-title">{title}</h2>
    ) : null,
    "top.right": composeContent(actions, toggle),
    "middle.center": open ? children : null,
    "bottom.center": open ? footer : null,
  });
  return (
    <ExtensionOwnerProvider owner={scope.owner}>
      <PanelPrimitive
        className={className}
        open={open}
        aria-busy={pending || undefined}
        {...primitiveProps}
        {...scope.dataAttributes}
      >
        <SpatialExtensionGrid
          surface="panel"
          scope={scope}
          content={spatialContent}
          middleCenterClassName="pm-panel-body"
          afterTop={
            error ? (
              <div role="alert" className="pm-panel-operation-error">
                {error.message}
              </div>
            ) : null
          }
        />
      </PanelPrimitive>
    </ExtensionOwnerProvider>
  );
}
