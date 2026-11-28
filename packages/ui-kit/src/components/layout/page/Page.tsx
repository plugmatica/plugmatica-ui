import * as React from "react";

import {
  ExtensionOwnerProvider,
  semanticChildAnchor,
  useExtensionCollection,
  useSemanticExtension,
  type ExtensionPlacement,
  type SemanticExtensionProps,
} from "../../../extensions";
import type { CompiledExtensionCarrier } from "../../../extensions/compiledMetadata";
import { resolveSemanticComponentRuntime } from "../../../extensions/semanticComponent";
import { cn } from "../../../foundations/lib/cn";
import {
  ExtensionErrorState,
  ExtensionLoadingState,
} from "../../extension-host";

export type PageItemContribution = {
  key: string;
  order?: number;
  placement?: ExtensionPlacement;
  render(): React.ReactNode;
};

export interface PageProps
  extends
    Omit<React.HTMLAttributes<HTMLDivElement>, "children">,
    SemanticExtensionProps {
  /** Content rendered inside the page. */
  children?: React.ReactNode;
}

/** Standard top-level plugin page surface with an ordered item collection. */
export const Page = React.forwardRef<HTMLDivElement, PageProps>(
  (forwardedProps, ref) => {
    const resolved = forwardedProps as PageProps & CompiledExtensionCarrier;
    const runtime = resolveSemanticComponentRuntime(resolved, "page");
    const {
      __pmExtension: _compiled,
      extension: _extension,
      instanceKey: _instanceKey,
      extensionContext: _extensionContext,
      children,
      className,
      ...props
    } = resolved;
    const scope = useSemanticExtension({
      surface: "page",
      extensionKey: runtime.extensionKey,
      instanceKey: runtime.instanceKey,
      extensionContext: runtime.extensionContext,
      component: "Page",
    });
    const payload = React.useMemo(
      () => ({ instanceKey: runtime.instanceKey }),
      [runtime.instanceKey],
    );
    const ownerItems = React.useMemo(
      () =>
        React.Children.toArray(children).map((child, index) => ({
          key: semanticChildAnchor(child, index),
          order: (index + 1) * 1000,
          value: child,
        })),
      [children],
    );
    const toExtensionItem = React.useCallback(
      (
        entry: import("../../../extensions/types").UiResolvedContribution<PageItemContribution>,
      ) => ({
        key: entry.contribution.key || entry.extensionKey,
        order: entry.contribution.order ?? entry.order,
        placement: entry.contribution.placement,
        value: entry.contribution.render(),
      }),
      [],
    );
    const collection = useExtensionCollection({
      scope,
      point: "items",
      payload,
      ownerItems,
      toExtensionItem,
    });

    return (
      <ExtensionOwnerProvider owner={scope.owner}>
        <div
          ref={ref}
          className={cn("pm-page", className)}
          {...props}
          {...scope.dataAttributes}
        >
          {scope.render("before", payload)}
          {collection.loading ? <ExtensionLoadingState /> : null}
          {collection.error ? (
            <ExtensionErrorState error={collection.error} />
          ) : null}
          {collection.items.map((item) => (
            <React.Fragment key={`${item.source}:${item.key}`}>
              {item.value}
            </React.Fragment>
          ))}
          {scope.render("after", payload)}
        </div>
      </ExtensionOwnerProvider>
    );
  },
);
Page.displayName = "Page";
