/** Semantic CSS Grid collection plus a private/presentational primitive. */
import * as React from "react";
import { cn } from "../../../foundations/lib/cn";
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
import {
  ExtensionErrorState,
  ExtensionLoadingState,
} from "../../extension-host";

export type GridCols = 1 | 2 | 3 | 4 | 6 | 12;
export type GridGap = "none" | "sm" | "md" | "lg" | "xl";
export type GridAlign = "start" | "center" | "end" | "stretch";
export type GridAutoRows = "auto" | "min" | "equal";
export type GridLayout = "fixed" | "auto-fit" | "balanced" | "fluid";
export type GridPacking = "ordered" | "dense";
export type GridBreakpoint = "sm" | "md" | "lg" | "xl";
export type GridSpan = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;
export type GridResponsiveColumns =
  | GridCols
  | Partial<Record<GridBreakpoint, GridCols>>;
export type GridResponsiveSpan =
  | GridSpan
  | "full"
  | Partial<Record<GridBreakpoint, GridSpan | "full">>;

const GRID_BREAKPOINTS: ReadonlyArray<readonly [GridBreakpoint, number]> = [
  ["sm", 0],
  ["md", 640],
  ["lg", 960],
  ["xl", 1280],
];

const DEFAULT_FLUID_COLUMNS: Readonly<Record<GridBreakpoint, GridCols>> = {
  sm: 1,
  md: 2,
  lg: 3,
  xl: 4,
};

// Used only when computed styles are unavailable; the rendered row-unit
// comes from --pm-grid-fluid-row-unit and is measured from CSS.
const FLUID_ROW_UNIT_PX = 4;

type GridStyle = React.CSSProperties & {
  "--pm-grid-tracks"?: string;
  "--pm-grid-min-item-width"?: string;
  "--pm-grid-max-item-width"?: string;
  "--pm-grid-fluid-columns"?: string | number;
  "--pm-grid-fluid-row-unit"?: string;
};

type GridSpanDataAttributes = {
  "data-pm-grid-span"?: string;
  "data-pm-grid-span-sm"?: string;
  "data-pm-grid-span-md"?: string;
  "data-pm-grid-span-lg"?: string;
  "data-pm-grid-span-xl"?: string;
};

function cssLength(value: string | number): string {
  return typeof value === "number" ? `${value}px` : String(value);
}

function initialFluidColumns(
  columns: GridResponsiveColumns | undefined,
): GridCols {
  if (typeof columns === "number") return columns;
  if (columns) {
    for (const [breakpoint] of GRID_BREAKPOINTS) {
      const value = columns[breakpoint];
      if (value != null) return value;
    }
  }
  return DEFAULT_FLUID_COLUMNS.sm;
}

function gridStyle(
  style: React.CSSProperties | undefined,
  layout: GridLayout,
  minItemWidth: React.CSSProperties["minWidth"] | undefined,
  maxItemWidth: React.CSSProperties["maxWidth"] | undefined,
  columns: GridResponsiveColumns | undefined,
  tracks: ReadonlyArray<number | "auto"> | undefined,
): GridStyle | undefined {
  if (
    layout === "fixed" &&
    tracks?.length &&
    tracks.every(
      (track) => track === "auto" || (Number.isFinite(track) && track > 0),
    )
  ) {
    return {
      ...style,
      "--pm-grid-tracks": tracks
        .map((track) => (track === "auto" ? "auto" : `minmax(0, ${track}fr)`))
        .join(" "),
    };
  }
  if (layout === "auto-fit" || layout === "balanced") {
    return {
      ...style,
      ...(minItemWidth == null
        ? {}
        : { "--pm-grid-min-item-width": cssLength(minItemWidth) }),
      ...(layout !== "balanced" || maxItemWidth == null
        ? {}
        : { "--pm-grid-max-item-width": cssLength(maxItemWidth) }),
    };
  }

  if (layout === "fluid") {
    return {
      ...style,
      "--pm-grid-fluid-columns": initialFluidColumns(columns),
    };
  }

  return style;
}

function breakpointForWidth(width: number): GridBreakpoint {
  let active: GridBreakpoint = "sm";
  for (const [breakpoint, minWidth] of GRID_BREAKPOINTS) {
    if (width >= minWidth) active = breakpoint;
  }
  return active;
}

function responsiveValueAt<T extends string | number>(
  value: T | Partial<Record<GridBreakpoint, T>> | undefined,
  breakpoint: GridBreakpoint,
  fallback: T,
): T {
  if (value == null) return fallback;
  if (typeof value !== "object") return value;

  let resolved = fallback;
  for (const [candidate] of GRID_BREAKPOINTS) {
    const candidateValue = value[candidate];
    if (candidateValue != null) resolved = candidateValue;
    if (candidate === breakpoint) break;
  }
  return resolved;
}

function columnsAt(
  columns: GridResponsiveColumns | undefined,
  breakpoint: GridBreakpoint,
): GridCols {
  return responsiveValueAt(
    columns,
    breakpoint,
    DEFAULT_FLUID_COLUMNS[breakpoint],
  );
}

function spanDataAttributes(
  span: GridResponsiveSpan | undefined,
): GridSpanDataAttributes {
  if (span == null) return {};
  if (typeof span !== "object") {
    return { "data-pm-grid-span": String(span) };
  }

  return {
    "data-pm-grid-span-sm": span.sm == null ? undefined : String(span.sm),
    "data-pm-grid-span-md": span.md == null ? undefined : String(span.md),
    "data-pm-grid-span-lg": span.lg == null ? undefined : String(span.lg),
    "data-pm-grid-span-xl": span.xl == null ? undefined : String(span.xl),
  };
}

function readResponsiveSpan(
  element: HTMLElement,
  breakpoint: GridBreakpoint,
): GridSpan | "full" | undefined {
  const direct = element.dataset.pmGridSpan;
  if (direct) return direct === "full" ? "full" : (Number(direct) as GridSpan);

  let resolved: GridSpan | "full" | undefined;
  for (const [candidate] of GRID_BREAKPOINTS) {
    const dataKey = `pmGridSpan${candidate[0].toUpperCase()}${candidate.slice(1)}`;
    const raw = element.dataset[dataKey];
    if (raw) resolved = raw === "full" ? "full" : (Number(raw) as GridSpan);
    if (candidate === breakpoint) break;
  }

  if (resolved != null) return resolved;

  return undefined;
}

function assignRef<T>(ref: React.ForwardedRef<T>, value: T | null): void {
  if (typeof ref === "function") {
    ref(value);
  } else if (ref) {
    ref.current = value;
  }
}

/**
 * Split a live collection across the minimum number of rows that can fit at
 * the current capacity, then distribute items across those rows as evenly as
 * possible. Earlier rows receive the remainder so reading order stays stable.
 *
 * Examples at a three-column capacity:
 * 4 -> [2, 2]
 * 7 -> [3, 2, 2]
 * 10 -> [3, 3, 2, 2]
 * 13 -> [3, 3, 3, 2, 2]
 *
 * @internal
 */
export function balancedRowSizes(
  itemCount: number,
  capacity: number,
): number[] {
  const items = Math.max(0, Math.floor(itemCount));
  if (items === 0) return [];

  const available = Math.max(1, Math.min(items, Math.floor(capacity)));
  const rowCount = Math.ceil(items / available);
  const base = Math.floor(items / rowCount);
  const remainder = items % rowCount;

  return Array.from(
    { length: rowCount },
    (_, rowIndex) => base + (rowIndex < remainder ? 1 : 0),
  );
}

function greatestCommonDivisor(left: number, right: number): number {
  let a = Math.abs(Math.floor(left));
  let b = Math.abs(Math.floor(right));
  while (b !== 0) {
    const next = a % b;
    a = b;
    b = next;
  }
  return a || 1;
}

function leastCommonMultiple(left: number, right: number): number {
  const a = Math.max(1, Math.floor(left));
  const b = Math.max(1, Math.floor(right));
  return Math.abs((a / greatestCommonDivisor(a, b)) * b);
}

/**
 * Resolve a virtual-track plan for a balanced grid. Mixed row sizes use the
 * least common multiple of their item counts so every row fills the same Grid
 * width without adding row wrapper elements.
 *
 * @internal
 */
export function balancedTrackPlan(
  itemCount: number,
  capacity: number,
): {
  rowSizes: number[];
  trackCount: number;
  itemSpans: number[];
  mixedRows: boolean;
} {
  const rowSizes = balancedRowSizes(itemCount, capacity);
  if (rowSizes.length === 0) {
    return {
      rowSizes,
      trackCount: 1,
      itemSpans: [],
      mixedRows: false,
    };
  }

  const distinctRowSizes = Array.from(new Set(rowSizes));
  const mixedRows = distinctRowSizes.length > 1;
  const trackCount = mixedRows
    ? distinctRowSizes.reduce(leastCommonMultiple, 1)
    : rowSizes[0]!;
  const itemSpans = rowSizes.flatMap((rowSize) =>
    Array.from({ length: rowSize }, () => trackCount / rowSize),
  );

  return { rowSizes, trackCount, itemSpans, mixedRows };
}

function useBalancedGridLayout(
  rootRef: React.RefObject<HTMLDivElement | null>,
  layout: GridLayout,
  minItemWidth: React.CSSProperties["minWidth"] | undefined,
): void {
  React.useLayoutEffect(() => {
    const root = rootRef.current;
    if (
      !root ||
      layout !== "balanced" ||
      typeof ResizeObserver === "undefined"
    ) {
      return;
    }

    const measure = document.createElement("span");
    measure.dataset.pmGridMeasure = "true";
    measure.setAttribute("aria-hidden", "true");
    Object.assign(measure.style, {
      position: "absolute",
      visibility: "hidden",
      pointerEvents: "none",
      insetInlineStart: "0",
      insetBlockStart: "0",
      blockSize: "0",
      overflow: "hidden",
    });
    root.appendChild(measure);

    const originals = new Map<HTMLElement, { gridColumnEnd: string }>();
    let frame: number | undefined;

    const children = () =>
      Array.from(root.children).filter(
        (child): child is HTMLElement =>
          child instanceof HTMLElement &&
          child.dataset.pmGridMeasure !== "true" &&
          child.dataset.collapsed !== "true" &&
          !child.hidden &&
          !child.classList.contains("pm-extension-loading") &&
          !child.classList.contains("pm-extension-boundary-error"),
      );

    const remember = (element: HTMLElement) => {
      if (!originals.has(element)) {
        originals.set(element, { gridColumnEnd: element.style.gridColumnEnd });
      }
    };

    const restore = (element: HTMLElement) => {
      const original = originals.get(element);
      if (!original) return;
      element.style.gridColumnEnd = original.gridColumnEnd;
      originals.delete(element);
    };

    const layoutItems = () => {
      frame = undefined;
      const width = root.getBoundingClientRect().width || root.clientWidth;
      const computed = getComputedStyle(root);
      const columnGap = Number.parseFloat(computed.columnGap) || 0;

      measure.style.inlineSize =
        minItemWidth == null
          ? "var(--pm-grid-min-item-width, var(--pm-grid-default-min-item-width))"
          : cssLength(minItemWidth);
      const measuredMinWidth = measure.getBoundingClientRect().width;
      const minimumWidth =
        Number.isFinite(measuredMinWidth) && measuredMinWidth > 0
          ? measuredMinWidth
          : 256;

      const current = children();
      const itemCount = current.length;
      const rawCapacity =
        width > 0
          ? Math.floor((width + columnGap) / (minimumWidth + columnGap))
          : 1;
      const capacity = Math.max(
        1,
        Math.min(Math.max(1, itemCount), rawCapacity),
      );
      const plan = balancedTrackPlan(itemCount, capacity);
      const activeColumns =
        plan.rowSizes.length === 0 ? 1 : Math.max(...plan.rowSizes);

      root.dataset.pmGridItemCount = String(itemCount);
      root.dataset.pmGridCapacity = String(capacity);
      root.dataset.pmGridColumns = String(activeColumns);
      root.dataset.pmGridRows = String(plan.rowSizes.length);
      root.dataset.pmGridRowSizes = plan.rowSizes.join(",");
      root.dataset.pmGridBalancedMixed = plan.mixedRows ? "true" : "false";
      root.dataset.pmGridBalancedReady = "true";
      root.style.setProperty(
        "--pm-grid-balanced-columns",
        String(activeColumns),
      );
      root.style.setProperty(
        "--pm-grid-balanced-tracks",
        String(plan.trackCount),
      );

      const currentSet = new Set(current);
      for (const element of originals.keys()) {
        if (!currentSet.has(element)) restore(element);
      }

      current.forEach((element, index) => {
        remember(element);
        const span = plan.itemSpans[index] ?? 1;
        const nextColumnEnd = `span ${span}`;
        if (element.style.gridColumnEnd !== nextColumnEnd) {
          element.style.gridColumnEnd = nextColumnEnd;
        }
      });
    };

    const scheduleLayout = () => {
      if (frame != null) return;
      if (typeof window.requestAnimationFrame === "function") {
        frame = window.requestAnimationFrame(layoutItems);
      } else {
        frame = window.setTimeout(layoutItems, 0);
      }
    };

    const resizeObserver = new ResizeObserver(scheduleLayout);
    resizeObserver.observe(root);

    const mutationObserver =
      typeof MutationObserver === "undefined"
        ? undefined
        : new MutationObserver(scheduleLayout);
    mutationObserver?.observe(root, { childList: true });

    layoutItems();

    return () => {
      if (frame != null) {
        if (typeof window.cancelAnimationFrame === "function") {
          window.cancelAnimationFrame(frame);
        } else {
          window.clearTimeout(frame);
        }
      }
      mutationObserver?.disconnect();
      resizeObserver.disconnect();
      for (const element of originals.keys()) restore(element);
      measure.remove();
      root.style.removeProperty("--pm-grid-balanced-columns");
      root.style.removeProperty("--pm-grid-balanced-tracks");
      delete root.dataset.pmGridBalancedReady;
      delete root.dataset.pmGridBalancedMixed;
      delete root.dataset.pmGridItemCount;
      delete root.dataset.pmGridCapacity;
      delete root.dataset.pmGridColumns;
      delete root.dataset.pmGridRows;
      delete root.dataset.pmGridRowSizes;
    };
  }, [layout, minItemWidth, rootRef]);
}

function useFluidGridLayout(
  rootRef: React.RefObject<HTMLDivElement | null>,
  layout: GridLayout,
  columns: GridResponsiveColumns | undefined,
): void {
  React.useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root || layout !== "fluid" || typeof ResizeObserver === "undefined") {
      return;
    }

    const originals = new Map<
      HTMLElement,
      { gridColumnEnd: string; gridRowEnd: string }
    >();
    const observed = new Set<HTMLElement>();
    let frame: number | undefined;

    const children = () =>
      Array.from(root.children).filter(
        (child): child is HTMLElement => child instanceof HTMLElement,
      );

    const remember = (element: HTMLElement) => {
      if (!originals.has(element)) {
        originals.set(element, {
          gridColumnEnd: element.style.gridColumnEnd,
          gridRowEnd: element.style.gridRowEnd,
        });
      }
    };

    const restore = (element: HTMLElement) => {
      const original = originals.get(element);
      if (!original) return;
      element.style.gridColumnEnd = original.gridColumnEnd;
      element.style.gridRowEnd = original.gridRowEnd;
      originals.delete(element);
    };

    const layoutItems = () => {
      frame = undefined;
      const width = root.getBoundingClientRect().width || root.clientWidth;
      const breakpoint = breakpointForWidth(width);
      const activeColumns = columnsAt(columns, breakpoint);

      root.dataset.pmGridBreakpoint = breakpoint;
      root.dataset.pmGridColumns = String(activeColumns);
      root.style.setProperty("--pm-grid-fluid-columns", String(activeColumns));

      const current = children();
      for (const element of current) {
        remember(element);
        const requested = readResponsiveSpan(element, breakpoint) ?? 1;
        const span =
          requested === "full"
            ? activeColumns
            : Math.max(1, Math.min(requested, activeColumns));
        const nextColumnEnd = `span ${span}`;
        if (element.style.gridColumnEnd !== nextColumnEnd) {
          element.style.gridColumnEnd = nextColumnEnd;
        }
      }

      // Column spans can change the content height, so read heights only after
      // all horizontal placement has been applied.
      const computed = getComputedStyle(root);
      const rowGap = Number.parseFloat(computed.rowGap) || 0;
      const rowUnit =
        Number.parseFloat(computed.gridAutoRows) || FLUID_ROW_UNIT_PX;
      const rowStep = rowUnit + rowGap;

      for (const element of current) {
        const height = element.getBoundingClientRect().height;
        const rowSpan = Math.max(
          1,
          Math.ceil((Math.max(0, height) + rowGap) / rowStep),
        );
        const nextRowEnd = `span ${rowSpan}`;
        if (element.style.gridRowEnd !== nextRowEnd) {
          element.style.gridRowEnd = nextRowEnd;
        }
      }
    };

    const scheduleLayout = () => {
      if (frame != null) return;
      if (typeof window.requestAnimationFrame === "function") {
        frame = window.requestAnimationFrame(layoutItems);
      } else {
        frame = window.setTimeout(layoutItems, 0);
      }
    };

    const resizeObserver = new ResizeObserver(scheduleLayout);

    const syncObservedChildren = () => {
      const current = new Set(children());
      for (const element of current) {
        remember(element);
        if (!observed.has(element)) {
          resizeObserver.observe(element);
          observed.add(element);
        }
      }
      for (const element of observed) {
        if (!current.has(element)) {
          resizeObserver.unobserve(element);
          observed.delete(element);
          restore(element);
        }
      }
      scheduleLayout();
    };

    resizeObserver.observe(root);
    syncObservedChildren();
    layoutItems();

    const mutationObserver =
      typeof MutationObserver === "undefined"
        ? undefined
        : new MutationObserver(syncObservedChildren);
    mutationObserver?.observe(root, { childList: true });

    return () => {
      if (frame != null) {
        if (typeof window.cancelAnimationFrame === "function") {
          window.cancelAnimationFrame(frame);
        } else {
          window.clearTimeout(frame);
        }
      }
      mutationObserver?.disconnect();
      resizeObserver.disconnect();
      for (const element of originals.keys()) restore(element);
      root.style.removeProperty("--pm-grid-fluid-columns");
      delete root.dataset.pmGridBreakpoint;
      delete root.dataset.pmGridColumns;
    };
  }, [columns, layout, rootRef]);
}

export interface GridProps
  extends React.HTMLAttributes<HTMLDivElement>,
    SemanticExtensionProps {
  /** Fixed column count. Ignored by adaptive layouts. */
  cols?: GridCols;
  /**
   * Optional fixed-layout track weights. Positive numbers are fractional tracks;
   * "auto" fits content (for example a row action). Invalid/empty arrays fall
   * back to cols. Adaptive layouts ignore tracks.
   */
  tracks?: ReadonlyArray<number | "auto">;
  /** Spacing token applied between grid rows and columns. */
  gap?: GridGap;
  /** Cross-axis alignment applied to items in the grid. */
  align?: GridAlign;
  /** Sizing rule applied to implicitly created grid rows. */
  autoRows?: GridAutoRows;
  /**
   * `fixed` uses `cols`. `auto-fit` creates equal columns from `minItemWidth`.
   * `balanced` also accounts for the live direct-item count, keeps the minimum
   * row count, and distributes items evenly across those rows. `fluid` is a
   * container-responsive masonry-style composition grid for different-height
   * and multi-column items.
   */
  layout?: GridLayout;
  /** Minimum column width used by `auto-fit` and `balanced`. Numbers are pixels. */
  minItemWidth?: React.CSSProperties["minWidth"];
  /**
   * Optional soft width ceiling for uniform rows in `layout="balanced"`.
   * Numbers are pixels. Mixed row compositions may exceed it so shorter rows
   * can fill the available width instead of leaving an empty slot.
   */
  maxItemWidth?: React.CSSProperties["maxWidth"];
  /**
   * Container-width column counts used by `layout="fluid"`. The size tiers are
   * sm < 640px, md >= 640px, lg >= 960px and xl >= 1280px.
   */
  columns?: GridResponsiveColumns;
  /** Whether fluid auto-placement may back-fill earlier gaps. */
  packing?: GridPacking;
  /** Hide the collection from normal layout while it has no owner/contributed items. */
  collapseWhenEmpty?: boolean;
}

type GridPrimitiveProps = Omit<
  GridProps,
  keyof SemanticExtensionProps | "collapseWhenEmpty"
>;

/** Presentational grid with no extension contract. Use for UI-kit internals only. */
export const GridPrimitive = React.forwardRef<
  HTMLDivElement,
  GridPrimitiveProps
>(
  (
    {
      className,
      cols = 2,
      tracks,
      gap = "md",
      align = "stretch",
      autoRows = "auto",
      layout = "fixed",
      minItemWidth,
      maxItemWidth,
      columns,
      packing = "ordered",
      style,
      ...props
    },
    forwardedRef,
  ) => {
    const rootRef = React.useRef<HTMLDivElement>(null);
    const setRootRef = React.useCallback(
      (node: HTMLDivElement | null) => {
        rootRef.current = node;
        assignRef(forwardedRef, node);
      },
      [forwardedRef],
    );

    useBalancedGridLayout(rootRef, layout as GridLayout, minItemWidth);
    useFluidGridLayout(rootRef, layout as GridLayout, columns);

    const resolvedStyle = gridStyle(
      style,
      layout as GridLayout,
      minItemWidth,
      maxItemWidth,
      columns,
      tracks,
    );

    return (
      <div
        ref={setRootRef}
        data-slot="grid"
        data-cols={cols}
        data-tracks={
          layout === "fixed" && resolvedStyle?.["--pm-grid-tracks"]
            ? ""
            : undefined
        }
        data-gap={gap}
        data-align={align}
        data-rows={autoRows}
        data-layout={layout}
        data-packing={packing}
        className={cn("pm-grid", className)}
        style={resolvedStyle}
        {...props}
      />
    );
  },
);
GridPrimitive.displayName = "GridPrimitive";

export interface GridItemProps extends React.HTMLAttributes<HTMLDivElement> {
  /**
   * Number of columns occupied by this item. Responsive values are resolved
   * from the fluid grid container width rather than the browser viewport.
   */
  span?: GridResponsiveSpan;
  /** Explicit starting column in a fixed grid; useful for aligned helper text. */
  start?: GridSpan;
}

export const GridItem = React.forwardRef<HTMLDivElement, GridItemProps>(
  ({ className, span, start, ...props }, ref) => (
    <div
      ref={ref}
      className={cn("pm-grid-item", className)}
      data-start={start}
      {...spanDataAttributes(span)}
      {...props}
    />
  ),
);
GridItem.displayName = "GridItem";

export type GridItemContribution = {
  key: string;
  order?: number;
  placement?: ExtensionPlacement;
  /** Structured responsive span used by owner and contributed grid items. */
  span?: GridResponsiveSpan;
  className?: string;
  render(): React.ReactNode;
};

function contributionSpanProps(
  span: GridItemContribution["span"],
): GridSpanDataAttributes & { style?: React.CSSProperties } {
  if (span == null) return {};
  return spanDataAttributes(span);
}

/**
 * Standard ordered layout collection. Direct semantic children become stable
 * owner anchors automatically; contributors can insert before/after them.
 */
const GridRoot = React.forwardRef<HTMLDivElement, GridProps>(
  (forwardedProps, ref) => {
    const resolved = forwardedProps as GridProps & CompiledExtensionCarrier;
    const runtime = resolveSemanticComponentRuntime(resolved, "grid");
    const {
      __pmExtension: _compiled,
      extension: _extension,
      instanceKey: _instanceKey,
      extensionContext: _extensionContext,
      collapseWhenEmpty = false,
      children,
      ...primitiveProps
    } = resolved;
    const scope = useSemanticExtension({
      surface: "grid",
      extensionKey: runtime.extensionKey,
      instanceKey: runtime.instanceKey,
      extensionContext: runtime.extensionContext,
      component: "Grid",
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
          value: {
            node: child,
            span: undefined as GridItemContribution["span"],
            className: undefined as string | undefined,
          },
        })),
      [children],
    );
    const toExtensionItem = React.useCallback(
      (
        entry: import("../../../extensions/types").UiResolvedContribution<GridItemContribution>,
      ) => ({
        key: entry.contribution.key || entry.extensionKey,
        order: entry.contribution.order ?? entry.order,
        placement: entry.contribution.placement,
        value: {
          node: entry.contribution.render(),
          span: entry.contribution.span,
          className: entry.contribution.className,
        },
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

    const collapsed =
      collapseWhenEmpty && collection.items.length === 0 && !collection.error;

    return (
      <ExtensionOwnerProvider owner={scope.owner}>
        <GridPrimitive
          ref={ref}
          {...primitiveProps}
          {...scope.dataAttributes}
          data-collapsed={collapsed ? "true" : undefined}
        >
          {collection.loading ? <ExtensionLoadingState /> : null}
          {collection.error ? (
            <ExtensionErrorState error={collection.error} />
          ) : null}
          {collection.items.map((item) =>
            item.source === "owner" ? (
              <React.Fragment key={`${item.source}:${item.key}`}>
                {item.value.node}
              </React.Fragment>
            ) : (
              <div
                key={`${item.source}:${item.key}`}
                className={cn("pm-grid-contribution", item.value.className)}
                data-pm-grid-item-key={item.key}
                {...contributionSpanProps(item.value.span)}
              >
                {item.value.node}
              </div>
            ),
          )}
        </GridPrimitive>
      </ExtensionOwnerProvider>
    );
  },
);
GridRoot.displayName = "Grid";

export const Grid = Object.assign(GridRoot, { Item: GridItem });
export default Grid;
