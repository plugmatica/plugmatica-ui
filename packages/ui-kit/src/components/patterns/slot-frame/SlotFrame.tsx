import * as React from "react";

import {
  ExtensionOwnerProvider,
  ExtensionRegion,
  ResolvedExtensionRegion,
  resolveExtensionRegionContent,
  type SemanticExtensionProps,
  useSemanticExtension,
} from "../../../extensions";
import type { CompiledExtensionCarrier } from "../../../extensions/compiledMetadata";
import { resolveSemanticComponentRuntime } from "../../../extensions/semanticComponent";
import { cn } from "../../../foundations/lib/cn";
import { hasRenderableNode } from "../../../foundations/lib/content";
import { CardPrimitive, type CardProps } from "../../surfaces/card/Card";

export interface SlotFrameProps extends SemanticExtensionProps {
  title?: React.ReactNode;
  description?: React.ReactNode;
  headerActions?: React.ReactNode;
  footer?: React.ReactNode;
  footerActions?: React.ReactNode;
  variant?: CardProps["variant"];
  density?: CardProps["density"];
  dividers?: CardProps["dividers"];
  debug?: boolean;
  debugLabel?: React.ReactNode;
  frameClassName?: string;
  cardClassName?: string;
  children?: React.ReactNode;
}

export function SlotFrame(forwardedProps: SlotFrameProps) {
  const resolvedProps = forwardedProps as SlotFrameProps &
    CompiledExtensionCarrier;
  const runtime = resolveSemanticComponentRuntime(resolvedProps, "slot_frame");
  const {
    extension: _extension,
    instanceKey: _instanceKey,
    extensionContext: _extensionContext,
    __pmExtension: _compiledExtension,
    title,
    description,
    headerActions,
    footer,
    footerActions,
    variant = "outline",
    density,
    dividers,
    debug = false,
    debugLabel,
    frameClassName,
    cardClassName,
    children,
  } = resolvedProps;
  const scope = useSemanticExtension({
    surface: "slot_frame",
    extensionKey: runtime.extensionKey ?? undefined,
    instanceKey: runtime.instanceKey,
    extensionContext: runtime.extensionContext,
    component: "SlotFrame",
  });

  const payload = React.useMemo(
    () => ({ title, description }),
    [description, title],
  );

  const headerActionsContent = resolveExtensionRegionContent(
    scope,
    "header.actions",
    payload,
    headerActions,
  );
  const footerBeforeContent = resolveExtensionRegionContent(
    scope,
    "footer.before",
    payload,
  );
  const footerActionsContent = resolveExtensionRegionContent(
    scope,
    "footer.actions",
    payload,
    footerActions,
  );
  const footerAfterContent = resolveExtensionRegionContent(
    scope,
    "footer.after",
    payload,
  );
  const contentBeforeContent = resolveExtensionRegionContent(
    scope,
    "content.before",
    payload,
  );
  const mainContent = resolveExtensionRegionContent(
    scope,
    "content",
    payload,
    children,
  );
  const contentAfterContent = resolveExtensionRegionContent(
    scope,
    "content.after",
    payload,
  );
  const hasBodyContent =
    hasRenderableNode(contentBeforeContent) ||
    hasRenderableNode(mainContent) ||
    hasRenderableNode(contentAfterContent);
  const hasFooterContent =
    hasRenderableNode(footerBeforeContent) ||
    hasRenderableNode(footer) ||
    hasRenderableNode(footerActionsContent) ||
    hasRenderableNode(footerAfterContent);

  return (
    <ExtensionOwnerProvider owner={scope.owner}>
      <div
        data-slot="slot-frame"
        data-debug={debug ? "true" : "false"}
        className={cn("pm-slot-frame", frameClassName)}
        {...scope.dataAttributes}
      >
        {debug ? (
          <div
            aria-hidden="true"
            data-slot="slot-frame-debug-border"
            className="pm-slot-frame-debug-border"
          />
        ) : null}

        {debug && debugLabel ? (
          <div
            data-slot="slot-frame-debug-label"
            aria-hidden="true"
            className="pm-slot-frame-debug-label"
          >
            {debugLabel}
          </div>
        ) : null}

        <ExtensionRegion
          scope={scope}
          point="header.before"
          payload={payload}
          className="pm-slot-frame-region pm-slot-frame-region-header-before"
        />

        <CardPrimitive
          variant={variant}
          density={density}
          dividers={dividers}
          title={title}
          description={description}
          actions={
            hasRenderableNode(headerActionsContent) ? (
              <ResolvedExtensionRegion
                scope={scope}
                point="header.actions"
                className="pm-slot-frame-region pm-slot-frame-region-header-actions"
                content={headerActionsContent}
              />
            ) : undefined
          }
          footer={
            hasFooterContent ? (
              <div className="pm-slot-frame-footer">
                <ResolvedExtensionRegion
                  scope={scope}
                  point="footer.before"
                  className="pm-slot-frame-region pm-slot-frame-region-footer-before"
                  content={footerBeforeContent}
                />

                {footer}

                <ResolvedExtensionRegion
                  scope={scope}
                  point="footer.actions"
                  className="pm-slot-frame-region pm-slot-frame-region-footer-actions"
                  content={footerActionsContent}
                />

                <ResolvedExtensionRegion
                  scope={scope}
                  point="footer.after"
                  className="pm-slot-frame-region pm-slot-frame-region-footer-after"
                  content={footerAfterContent}
                />
              </div>
            ) : undefined
          }
          className={cn("pm-slot-frame-card", cardClassName)}
        >
          {hasBodyContent ? (
            <>
              <ResolvedExtensionRegion
                scope={scope}
                point="content.before"
                className="pm-slot-frame-region pm-slot-frame-region-content-before"
                content={contentBeforeContent}
              />

              <ResolvedExtensionRegion
                scope={scope}
                point="content"
                className="pm-slot-frame-region pm-slot-frame-region-content"
                content={mainContent}
              />

              <ResolvedExtensionRegion
                scope={scope}
                point="content.after"
                className="pm-slot-frame-region pm-slot-frame-region-content-after"
                content={contentAfterContent}
              />
            </>
          ) : null}
        </CardPrimitive>
      </div>
    </ExtensionOwnerProvider>
  );
}

export default SlotFrame;
