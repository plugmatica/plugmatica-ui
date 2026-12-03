import * as React from "react";
import { cn } from "../../../foundations/lib/cn";
import { useUiI18n } from "../../../i18n";

/**
 * Supported column counts for {@link DescriptionList}.
 * @public
 */
export type DescriptionListColumns = 1 | 2 | 3 | 4;

/**
 * Supported item spans for {@link DescriptionListItem}.
 * @public
 */
export type DescriptionListSpan = DescriptionListColumns | "full";

/**
 * Item in the description list.
 * @public
 */
export interface DescriptionListItem {
  /**
   * Unique identifier for the item.
   */
  key?: string | number;
  /**
   * Term/Label for the item.
   */
  label: React.ReactNode;
  /**
   * Description/Value for the item.
   */
  value: React.ReactNode;
  /**
   * Optional status color indicator.
   */
  status?: "success" | "warning" | "error" | "info" | "default";
  /**
   * Number of DescriptionList columns occupied by this item.
   * Use `"full"` to span the full list width.
   * Values are clamped to the configured column count.
   * @defaultValue 1
   */
  span?: DescriptionListSpan;
  /**
   * Optional CSS class for the item container.
   */
  className?: string;
}

/**
 * Layout orientation of the description list.
 * @public
 */
export type DescriptionListOrientation = "horizontal" | "vertical";

/**
 * Visual density of the description list.
 * @public
 */
export type DescriptionListDensity = "compact" | "default";

type DescriptionListStyle = React.CSSProperties & {
  "--pm-description-list-columns"?: number;
};

/**
 * Props for {@link DescriptionList}.
 * @public
 */
export interface DescriptionListProps
  extends React.HTMLAttributes<HTMLDListElement> {
  /**
   * Array of items to display.
   */
  items: DescriptionListItem[];
  /**
   * Layout orientation within each item.
   * @defaultValue "horizontal"
   */
  orientation?: DescriptionListOrientation;
  /**
   * Number of columns used to arrange description items.
   * Narrow containers automatically present each item at full width.
   * @defaultValue 1
   */
  columns?: DescriptionListColumns;
  /**
   * Visual density.
   * @defaultValue "default"
   */
  density?: DescriptionListDensity;
  /**
   * Whether to show alternating row backgrounds.
   * @defaultValue false
   */
  zebra?: boolean;
  /**
   * Whether to show dividers between items.
   * @defaultValue false
   */
  dividers?: boolean;
  /**
   * Whether labels should have a fixed width in horizontal layout.
   * Useful for aligning values.
   * @defaultValue false
   */
  fixedLabelWidth?: boolean;
}

function resolvedSpan(
  span: DescriptionListSpan | undefined,
  columns: DescriptionListColumns,
): DescriptionListSpan {
  if (span === "full") return "full";
  return Math.max(1, Math.min(span ?? 1, columns)) as DescriptionListColumns;
}

/**
 * DescriptionList – a component to display term-description pairs.
 * Following "Props-First" approach.
 *
 * @public
 */
export const DescriptionList = React.forwardRef<
  HTMLDListElement,
  DescriptionListProps
>(
  (
    {
      items,
      orientation = "horizontal",
      columns = 1,
      density = "default",
      zebra = false,
      dividers = false,
      fixedLabelWidth = false,
      className,
      style,
      ...props
    },
    ref,
  ) => {
    const { t } = useUiI18n();
    const statusLabel = (
      status: NonNullable<DescriptionListItem["status"]>,
    ) => {
      switch (status) {
        case "success":
          return t("status.success");
        case "warning":
          return t("status.warning");
        case "error":
          return t("status.error");
        case "info":
          return t("status.info");
        default:
          return t("fields.status");
      }
    };

    const listStyle: DescriptionListStyle = {
      ...style,
      "--pm-description-list-columns": columns,
    };

    return (
      <dl
        ref={ref}
        data-slot="description-list"
        data-orientation={orientation}
        data-columns={columns}
        data-density={density}
        data-zebra={zebra ? "true" : undefined}
        data-dividers={dividers ? "true" : undefined}
        data-fixed-label={fixedLabelWidth ? "true" : undefined}
        className={cn("pm-description-list", className)}
        style={listStyle}
        {...props}
      >
        {items.map((item, index) => (
          <div
            key={item.key ?? index}
            className={cn("pm-description-list-item", item.className)}
            data-status={item.status}
            data-span={resolvedSpan(item.span, columns)}
          >
            <dt className="pm-description-list-label">{item.label}</dt>
            <dd className="pm-description-list-value">
              {item.status ? (
                <>
                  <span
                    className="pm-description-list-status-dot"
                    aria-hidden="true"
                  />
                  <span className="sr-only">{statusLabel(item.status)}</span>
                </>
              ) : null}
              {item.value}
            </dd>
          </div>
        ))}
      </dl>
    );
  },
);

DescriptionList.displayName = "DescriptionList";

export default DescriptionList;
