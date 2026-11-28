import * as React from "react";

import {
  ExtensionOwnerProvider,
  ExtensionRegion,
  extensionRegionDataAttributes,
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
import { Stack } from "../stack";
import { Typography } from "../../ui/typography";
import {
  ActionButton,
  assertUniqueStableKeys,
} from "../../ui/button/ActionButton";
import type {
  ActionDefinition,
  ActionHandler,
} from "../../ui/button/ActionDefinition";

export type PageHeaderActionContribution = {
  key: string;
  order?: number;
  placement?: ExtensionPlacement;
  render(): React.ReactNode;
};

export interface PageHeaderProps
  extends
    Omit<React.HTMLAttributes<HTMLDivElement>, "title" | "children">,
    SemanticExtensionProps {
  /** Primary title content displayed by the page header. */
  title: React.ReactNode;
  /** Supporting description displayed by the page header. */
  description?: React.ReactNode;
  /** Structured page-level actions. Prefer this model for ordinary actions. */
  actions?: ActionDefinition[];
  /** Executes owner-defined structured actions through the action lifecycle. */
  onAction?: ActionHandler;
  /**
   * Escape hatch for complex action controls that cannot be represented by
   * ActionDefinition (for example a menu trigger). Rendered after `actions`.
   */
  actionContent?: React.ReactNode;
}

/** Page heading whose action group is an ordered standard extension collection. */
export function PageHeader(forwardedProps: PageHeaderProps) {
  const resolved = forwardedProps as PageHeaderProps & CompiledExtensionCarrier;
  const runtime = resolveSemanticComponentRuntime(resolved, "page_header");
  const {
    __pmExtension: _compiled,
    extension: _extension,
    instanceKey: _instanceKey,
    extensionContext: _extensionContext,
    title,
    description,
    actions,
    onAction,
    actionContent,
    className,
    ...rootProps
  } = resolved;
  const scope = useSemanticExtension({
    surface: "page_header",
    extensionKey: runtime.extensionKey,
    instanceKey: runtime.instanceKey,
    extensionContext: runtime.extensionContext,
    component: "PageHeader",
  });
  const payload = React.useMemo(
    () => ({ title, description }),
    [description, title],
  );
  const ownerItems = React.useMemo(() => {
    const declaredActions = actions ?? [];
    assertUniqueStableKeys(
      declaredActions.map((action) => action.key),
      "PageHeader",
      "action",
    );
    const structured = declaredActions
      .filter((action) => !action.hidden)
      .map((action, index) => ({
        key: action.key,
        order: action.order ?? (index + 1) * 1000,
        value: (
          <ActionButton definition={action} onAction={onAction} />
        ) as React.ReactNode,
      }));
    const customOffset = structured.length;
    const custom = React.Children.toArray(actionContent).map(
      (action, index) => ({
        key: semanticChildAnchor(action, index),
        order: (customOffset + index + 1) * 1000,
        value: action,
      }),
    );
    return [...structured, ...custom];
  }, [actionContent, actions, onAction]);
  const toExtensionItem = React.useCallback(
    (
      entry: import("../../../extensions/types").UiResolvedContribution<PageHeaderActionContribution>,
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
    point: "actions",
    payload,
    ownerItems,
    toExtensionItem,
  });

  return (
    <ExtensionOwnerProvider owner={scope.owner}>
      <div
        className={cn("pm-page-header", className)}
        {...rootProps}
        {...scope.dataAttributes}
      >
        <div className="pm-page-header-copy">
          <ExtensionRegion
            scope={scope}
            point="title.before"
            payload={payload}
            className="pm-page-header-title-before"
          />
          <Typography.Text
            as="h1"
            size="2xl"
            weight="bold"
            className="pm-page-header-title"
          >
            {title}
          </Typography.Text>
          {Boolean(description) || description === 0 ? (
            <Typography.Text
              as="p"
              color="muted"
              className="pm-page-header-description"
            >
              {description}
            </Typography.Text>
          ) : null}
          <ExtensionRegion
            scope={scope}
            point="title.after"
            payload={payload}
            className="pm-page-header-title-after"
          />
        </div>
        {collection.loading ||
        collection.error ||
        collection.items.length > 0 ? (
          <Stack
            direction="row"
            align="center"
            gap="sm"
            wrap
            className="pm-page-header-actions"
            {...extensionRegionDataAttributes(scope, "actions")}
          >
            {collection.loading ? <ExtensionLoadingState /> : null}
            {collection.error ? (
              <ExtensionErrorState error={collection.error} />
            ) : null}
            {collection.items.map((item) => (
              <React.Fragment key={`${item.source}:${item.key}`}>
                {item.value}
              </React.Fragment>
            ))}
          </Stack>
        ) : null}
      </div>
    </ExtensionOwnerProvider>
  );
}
