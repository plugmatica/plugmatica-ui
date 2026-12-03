/** A token-driven semantic card with a UI-kit-owned 3×3 extension topology. */
import * as React from "react";
import {
  ExtensionOwnerProvider,
  useSemanticExtension,
  type SemanticExtensionProps,
} from "../../../extensions";
import type { CompiledExtensionCarrier } from "../../../extensions/compiledMetadata";
import { resolveSemanticComponentRuntime } from "../../../extensions/semanticComponent";
import { cn } from "../../../foundations/lib/cn";
import { hasRenderableNode } from "../../../foundations/lib/content";
import {
  SpatialExtensionGrid,
  hasSpatialContent,
  resolveSpatialContent,
} from "../spatial/SpatialExtensionGrid";

export type CardVariant =
  | "default"
  | "outline"
  | "subtle"
  | "ghost"
  | "elevated"
  | "panel";
export type CardDensity = "compact" | "default" | "relaxed";
export type CardDividers = "none" | "header" | "footer" | "both";
export type CardContentInset = "default" | "none";

export interface CardProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "title">,
    SemanticExtensionProps {
  /** Visual variant used to render the card. */
  variant?: CardVariant;
  /** Controls the card spacing density. */
  density?: CardDensity;
  /** Controls which internal card sections render separator borders. */
  dividers?: CardDividers;
  /** Primary title content displayed by the card. */
  title?: React.ReactNode;
  /** Supporting description displayed by the card. */
  description?: React.ReactNode;
  /** Action controls rendered in the card header or action area. */
  actions?: React.ReactNode;
  /** Content rendered in the card footer area. */
  footer?: React.ReactNode;
  /** Additional CSS class names applied to the component content region. */
  contentClassName?: string;
  /** Controls the horizontal inset applied to the card content area. */
  contentInset?: CardContentInset;
}

type CardVisualProps = Omit<CardProps, keyof SemanticExtensionProps>;

/** Package-internal presentational card. It deliberately has no extension identity. */
export const CardPrimitive = React.forwardRef<HTMLDivElement, CardVisualProps>(
  (
    {
      className,
      contentClassName,
      variant = "default",
      density = "default",
      dividers = "footer",
      title,
      description,
      actions,
      footer,
      children,
      contentInset,
      ...props
    },
    ref,
  ) => {
    const hasTitle = hasRenderableNode(title);
    const hasDescription = hasRenderableNode(description);
    const hasHeaderActions = hasRenderableNode(actions);
    const hasHeader = hasTitle || hasDescription || hasHeaderActions;
    const hasBody = hasRenderableNode(children);
    const hasFooter = hasRenderableNode(footer);
    return (
      <div
        ref={ref}
        data-slot="card"
        data-variant={variant}
        data-density={density}
        data-dividers={dividers}
        className={cn("pm-card", className)}
        {...props}
      >
        {hasHeader ? (
          <CardHeader>
            <div>
              {hasTitle ? <CardTitle>{title}</CardTitle> : null}
              {hasDescription ? (
                <CardDescription>{description}</CardDescription>
              ) : null}
            </div>
            {hasHeaderActions ? (
              <div data-slot="card-action" className="pm-card-action">
                {actions}
              </div>
            ) : null}
          </CardHeader>
        ) : null}
        {hasBody ? (
          <CardContent className={contentClassName} data-inset={contentInset}>
            {children}
          </CardContent>
        ) : null}
        {hasFooter ? <CardFooter>{footer}</CardFooter> : null}
      </div>
    );
  },
);
CardPrimitive.displayName = "CardPrimitive";

/**
 * Public Card. The nine spatial zones are always owned by UI-kit; plugin code
 * never declares slots inside a Card. Owner title/actions/content/footer occupy
 * the natural center/right zones and contributions compose around them.
 */
export const Card = React.forwardRef<HTMLDivElement, CardProps>(
  (forwardedProps, ref) => {
    const resolved = forwardedProps as CardProps & CompiledExtensionCarrier;
    const runtime = resolveSemanticComponentRuntime(resolved, "card");
    const {
      __pmExtension: _compiled,
      extension: _extension,
      instanceKey: _instanceKey,
      extensionContext: _extensionContext,
      title,
      description,
      actions,
      footer,
      children,
      contentClassName,
      contentInset = "default",
      ...primitiveProps
    } = resolved;
    const scope = useSemanticExtension({
      surface: "card",
      extensionKey: runtime.extensionKey,
      instanceKey: runtime.instanceKey,
      extensionContext: runtime.extensionContext,
      component: "Card",
    });
    const payload = React.useMemo(
      () => ({
        title,
        description,
        instanceKey: runtime.instanceKey,
        context: runtime.extensionContext,
      }),
      [description, runtime.extensionContext, runtime.instanceKey, title],
    );

    const spatialContent = resolveSpatialContent(scope, payload, {
      "top.center": (
        <>
          {hasRenderableNode(title) ? <CardTitle>{title}</CardTitle> : null}
          {hasRenderableNode(description) ? (
            <CardDescription>{description}</CardDescription>
          ) : null}
        </>
      ),
      "top.right": actions,
      "middle.center": children,
      "bottom.center": footer,
    });

    return (
      <ExtensionOwnerProvider owner={scope.owner}>
        <CardPrimitive
          ref={ref}
          {...primitiveProps}
          contentInset="none"
          {...scope.dataAttributes}
        >
          {hasSpatialContent(spatialContent) ? (
            <SpatialExtensionGrid
              surface="card"
              scope={scope}
              content={spatialContent}
              middleCenterClassName={cn(
                "pm-card-zone-body",
                contentInset === "none" && "pm-card-zone-body-flush",
                contentClassName,
              )}
            />
          ) : null}
        </CardPrimitive>
      </ExtensionOwnerProvider>
    );
  },
);
Card.displayName = "Card";

export const CardHeader = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    data-slot="card-header"
    className={cn("pm-card-header", className)}
    {...props}
  />
));
CardHeader.displayName = "CardHeader";
export const CardTitle = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    data-slot="card-title"
    className={cn("pm-card-title", className)}
    {...props}
  />
));
CardTitle.displayName = "CardTitle";
export const CardDescription = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    data-slot="card-description"
    className={cn("pm-card-description", className)}
    {...props}
  />
));
CardDescription.displayName = "CardDescription";
export const CardContent = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    data-slot="card-content"
    className={cn("pm-card-content", className)}
    {...props}
  />
));
CardContent.displayName = "CardContent";
export const CardFooter = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    data-slot="card-footer"
    className={cn("pm-card-footer", className)}
    {...props}
  />
));
CardFooter.displayName = "CardFooter";
export default Card;
