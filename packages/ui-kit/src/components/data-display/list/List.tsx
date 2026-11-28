/**
 * Props-first dense object list for application and plugin surfaces.
 * @category Data Display
 * @sidebar 2
 */

import * as React from "react";
import { cn } from "../../../foundations/lib/cn";
import { hasRenderableNode } from "../../../foundations/lib/content";
import { ButtonPrimitive } from "../../ui/button/Button";
import type { ActionDefinition } from "../../ui/button/ActionDefinition";
import { Icon } from "../../ui/icons";

/** Visual density of a List. @public */
export type ListDensity = "compact" | "default" | "relaxed";

/** Surface treatment of a List. @public */
export type ListVariant = "default" | "outline" | "subtle";

/** Structured action rendered at the end of a List item. @public */
export interface ListItemActionData<
  TData = unknown,
> extends ActionDefinition<TData> {}

/** Data-driven List row. @public */
export interface ListItemData {
  /** Stable row identity. */
  id: string;
  /** Primary row label. */
  title: React.ReactNode;
  /** Optional supporting copy. */
  description?: React.ReactNode;
  /** Leading icon/content. String values are resolved through Plugmatica Icon. */
  leading?: React.ReactNode | string | null;
  /** Compact metadata rendered beside the title (for example Badge). */
  metadata?: React.ReactNode;
  /** Passive trailing content such as a chevron or status. */
  trailing?: React.ReactNode;
  /** Native destination for the primary row content. */
  href?: string;
  target?: React.HTMLAttributeAnchorTarget;
  rel?: string;
  /** Prevents primary and structured action activation. */
  disabled?: boolean;
  /** Optional structured row actions. */
  actions?: readonly ListItemActionData[];
  /** Consumer-owned payload retained on selection. */
  data?: unknown;
}

/** Props for {@link List}. @public */
export interface ListProps extends Omit<
  React.HTMLAttributes<HTMLUListElement>,
  "onSelect"
> {
  /** Rows rendered by the List. */
  items: readonly ListItemData[];
  /** Visual density. @defaultValue "default" */
  density?: ListDensity;
  /** Surface treatment. @defaultValue "default" */
  variant?: ListVariant;
  /** Show separators between rows. @defaultValue true */
  dividers?: boolean;
  /** Content rendered when `items` is empty. */
  emptyContent?: React.ReactNode;
  /**
   * Makes rows without `href` selectable using a native button primary area.
   * Rows with `href` remain native anchors.
   */
  onItemSelect?: (
    item: ListItemData,
    event: React.MouseEvent<HTMLElement>,
  ) => void | Promise<void>;
  /** Executes structured item actions without embedding callbacks in item data. */
  onAction?: (
    item: ListItemData,
    action: Readonly<ListItemActionData>,
    event: React.MouseEvent<HTMLElement>,
  ) => void | Promise<void>;
}

function renderLeading(leading: ListItemData["leading"]) {
  if (typeof leading === "string") return <Icon name={leading} />;
  return leading;
}

function ListAction({
  action,
  item,
  onAction,
}: {
  action: ListItemActionData;
  item: ListItemData;
  onAction?: ListProps["onAction"];
}) {
  if (action.hidden) return null;

  return (
    <ButtonPrimitive
      variant={action.variant ?? "text"}
      color={action.color ?? "default"}
      size="sm"
      density="compact"
      leading={action.icon}
      trailing={action.trailing}
      disabled={Boolean(item.disabled || action.disabled || !onAction)}
      loading={action.loading}
      aria-label={action.ariaLabel}
      onClick={(event) =>
        void onAction?.(
          item,
          action,
          event as unknown as React.MouseEvent<HTMLElement>,
        )
      }
    >
      {action.label}
    </ButtonPrimitive>
  );
}

function ListMain({
  item,
  onItemSelect,
}: {
  item: ListItemData;
  onItemSelect?: ListProps["onItemSelect"];
}) {
  const content = (
    <>
      {hasRenderableNode(item.leading) ? (
        <span className="pm-list-leading" aria-hidden="true">
          {renderLeading(item.leading)}
        </span>
      ) : null}
      <span className="pm-list-copy">
        <span className="pm-list-heading">
          <span className="pm-list-title">{item.title}</span>
          {hasRenderableNode(item.metadata) ? (
            <span className="pm-list-metadata">{item.metadata}</span>
          ) : null}
        </span>
        {hasRenderableNode(item.description) ? (
          <span className="pm-list-description">{item.description}</span>
        ) : null}
      </span>
      {hasRenderableNode(item.trailing) ? (
        <span className="pm-list-trailing" aria-hidden="true">
          {item.trailing}
        </span>
      ) : null}
    </>
  );

  const className = "pm-list-main";

  if (item.href) {
    return (
      <a
        className={className}
        href={item.disabled ? undefined : item.href}
        target={item.target}
        rel={item.rel}
        aria-disabled={item.disabled || undefined}
        tabIndex={item.disabled ? -1 : undefined}
        onClick={(event) => {
          if (item.disabled) {
            event.preventDefault();
            return;
          }
          void onItemSelect?.(item, event);
        }}
      >
        {content}
      </a>
    );
  }

  if (onItemSelect) {
    return (
      <button
        className={className}
        type="button"
        disabled={item.disabled}
        onClick={(event) => void onItemSelect(item, event)}
      >
        {content}
      </button>
    );
  }

  return <div className={className}>{content}</div>;
}

/**
 * List displays a scalable collection of objects between Card and DataTable.
 *
 * Prefer this props-first API for normal application/plugin usage. Use Card for
 * rich standalone surfaces, DataTable for columnar datasets, and NavMenu for
 * navigation hierarchy.
 *
 * @public
 */
export const List = React.forwardRef<HTMLUListElement, ListProps>(
  (
    {
      items,
      density = "default",
      variant = "default",
      dividers = true,
      emptyContent,
      onItemSelect,
      onAction,
      className,
      ...props
    },
    ref,
  ) => {
    return (
      <ul
        ref={ref}
        data-slot="list"
        data-density={density}
        data-variant={variant}
        data-dividers={dividers ? "true" : "false"}
        className={cn("pm-list", className)}
        {...props}
      >
        {items.length === 0 && emptyContent !== undefined ? (
          <li data-slot="list-empty" className="pm-list-empty">
            {emptyContent}
          </li>
        ) : null}
        {items.map((item) => (
          <li
            key={item.id}
            data-slot="list-item"
            data-disabled={item.disabled ? "true" : undefined}
            data-interactive={item.href || onItemSelect ? "true" : undefined}
            className="pm-list-item"
          >
            <ListMain item={item} onItemSelect={onItemSelect} />
            {item.actions?.length ? (
              <span className="pm-list-actions">
                {item.actions.map((action) => (
                  <ListAction
                    key={action.key}
                    action={action}
                    item={item}
                    onAction={onAction}
                  />
                ))}
              </span>
            ) : null}
          </li>
        ))}
      </ul>
    );
  },
);

List.displayName = "List";

export default List;
