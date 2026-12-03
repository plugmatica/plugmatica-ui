import { useVirtualizer } from "@tanstack/react-virtual";
import { format, formatDistanceToNow, isValid, parseISO } from "date-fns";
import { ChevronDown, ChevronUp } from "lucide-react";
import * as React from "react";
import { cn } from "../../../foundations/lib/cn";
import { useInheritedDirection } from "../../../foundations/lib/useInheritedDirection";
import { useUiI18n } from "../../../i18n";

export type TimelineOrientation = "vertical" | "horizontal";
export type TimelineLayout = "left" | "alternate";
export type TimelineStatus =
  | "default"
  | "success"
  | "warning"
  | "error"
  | "info";
export type TimelineMarkerSize = "sm" | "md" | "lg";
export type TimelineLineStyle = "solid" | "dashed" | "dotted";

type TimestampInput = Date | React.ReactNode;

export interface TimelineEvent {
  id: string | number;
  marker?: React.ReactNode;
  status?: TimelineStatus;
  markerSize?: TimelineMarkerSize;
  timestamp?: TimestampInput;
  secondaryTimestamp?: TimestampInput;
  title?: React.ReactNode;
  description?: React.ReactNode;
  content?: React.ReactNode;
  isExpandable?: boolean;
  defaultExpanded?: boolean;
  onClick?: (event: TimelineEvent) => void;
  /** Accessible label for the explicit details action rendered when onClick is set. */
  actionLabel?: string;
  className?: string;
  dotClassName?: string;
  titleClassName?: string;
  descriptionClassName?: string;
  group?: string;
}

export interface TimelineProps {
  /** Events rendered by the calendar or timeline. */
  events: TimelineEvent[];
  /** Axis or axes along which the component lays out or scrolls content. */
  orientation?: TimelineOrientation;
  /** Layout direction used to arrange labels, controls, or steps within the component. */
  layout?: TimelineLayout;
  /** Visual style used for the timeline connector line. */
  lineStyle?: TimelineLineStyle;
  /** Reverses the rendered event order when true. */
  reverse?: boolean;
  /** Groups timeline events by their group field or by a custom grouping function. */
  groupBy?: "group" | ((event: TimelineEvent) => string);
  /** Enables virtualized rendering for large event collections. */
  virtualized?: boolean;
  /** Estimated item size, in pixels, used by the timeline virtualizer. */
  estimateItemSize?: number;
  /**
   * Custom formatting for timestamps.
   * If true, uses relative time (e.g., "5 minutes ago").
   */
  relativeTime?: boolean;
  /** Additional CSS class names applied to the timeline root. */
  className?: string;
}

const formatTimestamp = (date: Date, relative: boolean) =>
  relative
    ? formatDistanceToNow(date, { addSuffix: true })
    : format(date, "MMM d, yyyy HH:mm");

const renderTimestamp = (
  ts: TimestampInput,
  relative = false,
): React.ReactNode => {
  if (ts == null || ts === false) return null;

  if (ts instanceof Date) {
    return isValid(ts) ? formatTimestamp(ts, relative) : null;
  }

  if (typeof ts === "string") {
    const parsed = parseISO(ts);

    return isValid(parsed) ? formatTimestamp(parsed, relative) : ts;
  }

  if (typeof ts === "number") {
    const parsed = new Date(ts);

    return isValid(parsed) ? formatTimestamp(parsed, relative) : ts;
  }

  return ts;
};

const TimelineItem: React.FC<{
  event: TimelineEvent;
  orientation: TimelineOrientation;
  layout: TimelineLayout;
  lineStyle: TimelineLineStyle;
  relativeTime: boolean;
  isLast: boolean;
  index: number;
  innerRef?: (el: HTMLElement | null) => void;
  style?: React.CSSProperties;
}> = ({
  event,
  orientation,
  layout,
  lineStyle,
  relativeTime,
  isLast,
  index,
  innerRef,
  style,
}) => {
  const { t } = useUiI18n();
  const [isExpanded, setIsExpanded] = React.useState(
    event.defaultExpanded ?? false,
  );

  const handleToggle = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsExpanded(!isExpanded);
  };

  const isLeft = layout === "alternate" ? index % 2 === 0 : true;
  const leading =
    layout === "alternate" && (orientation === "horizontal" ? isLeft : !isLeft);
  // useId prevents collisions when different timelines reuse the same event ID.
  const contentId = React.useId();

  const itemContent = (
    <>
      {event.timestamp && (
        <div className="pm-timeline-timestamp">
          {renderTimestamp(event.timestamp, relativeTime)}
        </div>
      )}

      {(event.title || event.onClick || event.isExpandable) && (
        <div className="pm-timeline-header">
          {event.title && (
            <div className={cn("pm-timeline-title", event.titleClassName)}>
              {event.title}
            </div>
          )}
          <div className="pm-timeline-header-actions">
            {event.onClick && (
              <button
                type="button"
                className="pm-timeline-open-button"
                onClick={() => event.onClick?.(event)}
              >
                {event.actionLabel ?? t("timeline.openDetails")}
              </button>
            )}
            {event.isExpandable && (
              <button
                type="button"
                className="pm-timeline-expand-button"
                onClick={handleToggle}
                aria-expanded={isExpanded}
                aria-controls={event.content ? contentId : undefined}
                aria-label={
                  isExpanded
                    ? t("timeline.collapseEvent")
                    : t("timeline.expandEvent")
                }
              >
                {isExpanded ? (
                  <ChevronUp size={14} />
                ) : (
                  <ChevronDown size={14} />
                )}
              </button>
            )}
          </div>
        </div>
      )}

      {event.description && (
        <div
          className={cn("pm-timeline-description", event.descriptionClassName)}
        >
          {event.description}
        </div>
      )}

      {event.content && (
        <div
          id={contentId}
          className="pm-timeline-extra-content"
          hidden={Boolean(event.isExpandable && !isExpanded)}
        >
          {event.content}
        </div>
      )}

      {event.secondaryTimestamp && (
        <div className="pm-timeline-secondary-timestamp">
          {renderTimestamp(event.secondaryTimestamp, false)}
        </div>
      )}
    </>
  );

  return (
    <div
      ref={innerRef}
      style={style}
      className={cn(
        "pm-timeline-item",
        event.isExpandable && "pm-timeline-item-expandable",
        isExpanded && "pm-timeline-item-expanded",
        event.className,
      )}
      data-index={index}
      data-orientation={orientation}
      data-layout={layout}
      data-side={layout === "alternate" ? (isLeft ? "left" : "right") : "left"}
      data-status={event.status ?? "default"}
      data-marker-size={event.markerSize ?? "md"}
    >
      <div className="pm-timeline-left">
        {leading && (
          <div className="pm-timeline-content pm-timeline-side-content">
            {itemContent}
          </div>
        )}
      </div>

      <div className="pm-timeline-separator">
        <div className={cn("pm-timeline-dot", event.dotClassName)}>
          {event.marker ?? <div className="pm-timeline-dot-inner" />}
        </div>
        {!isLast && (
          <div className="pm-timeline-connector" data-line-style={lineStyle} />
        )}
      </div>

      <div className="pm-timeline-right">
        {!leading && <div className="pm-timeline-content">{itemContent}</div>}
      </div>
    </div>
  );
};

export const Timeline = React.forwardRef<HTMLDivElement, TimelineProps>(
  (
    {
      events,
      orientation = "vertical",
      layout = "left",
      lineStyle = "solid",
      reverse = false,
      groupBy,
      virtualized = false,
      estimateItemSize = 80,
      relativeTime = true,
      className,
    },
    ref,
  ) => {
    const { t } = useUiI18n();
    const sortedEvents = React.useMemo(
      () => (reverse ? [...events].reverse() : events),
      [events, reverse],
    );
    const parentRef = React.useRef<HTMLDivElement>(null);
    const direction = useInheritedDirection(parentRef, undefined, true);
    const getItemKey = React.useCallback(
      (index: number) => sortedEvents[index].id,
      [sortedEvents],
    );

    const virtualizer = useVirtualizer({
      count: sortedEvents.length,
      getScrollElement: () => parentRef.current,
      estimateSize: () => estimateItemSize,
      overscan: 5,
      horizontal: orientation === "horizontal",
      isRtl: direction === "rtl",
      enabled: virtualized,
      getItemKey,
    });

    const combinedRef = (node: HTMLDivElement | null) => {
      parentRef.current = node;
      if (typeof ref === "function") ref(node);
      else if (ref) ref.current = node;
    };

    if (groupBy && !virtualized) {
      const groups: Record<string, TimelineEvent[]> = {};
      for (const event of sortedEvents) {
        const groupKey =
          typeof groupBy === "function"
            ? groupBy(event)
            : (event.group ?? t("timeline.otherGroup"));
        if (!groups[groupKey]) groups[groupKey] = [];
        groups[groupKey].push(event);
      }

      return (
        <div
          ref={combinedRef}
          data-slot="timeline"
          data-orientation={orientation}
          data-layout={layout}
          data-grouped="true"
          className={cn("pm-timeline", className)}
        >
          {Object.entries(groups).map(([groupName, groupEvents]) => (
            <div
              key={groupName}
              className="pm-timeline-group"
              style={
                orientation === "horizontal"
                  ? { gridColumn: `span ${groupEvents.length}` }
                  : undefined
              }
            >
              <div className="pm-timeline-group-header">
                <div className="pm-timeline-group-title">{groupName}</div>
              </div>
              {groupEvents.map((event, index) => (
                <TimelineItem
                  key={event.id}
                  event={event}
                  orientation={orientation}
                  layout={layout}
                  lineStyle={lineStyle}
                  relativeTime={relativeTime}
                  isLast={index === groupEvents.length - 1}
                  index={index}
                />
              ))}
            </div>
          ))}
        </div>
      );
    }

    if (virtualized) {
      return (
        <div
          ref={combinedRef}
          data-slot="timeline"
          data-orientation={orientation}
          data-layout={layout}
          data-virtualized="true"
          className={cn("pm-timeline pm-timeline-virtualized", className)}
        >
          <div
            style={{
              height:
                orientation === "vertical"
                  ? `${virtualizer.getTotalSize()}px`
                  : "100%",
              width:
                orientation === "horizontal"
                  ? `${virtualizer.getTotalSize()}px`
                  : "auto",
              position: "relative",
            }}
          >
            {virtualizer.getVirtualItems().map((virtualRow) => (
              <TimelineItem
                key={sortedEvents[virtualRow.index].id}
                event={sortedEvents[virtualRow.index]}
                orientation={orientation}
                layout={layout}
                lineStyle={lineStyle}
                relativeTime={relativeTime}
                isLast={virtualRow.index === sortedEvents.length - 1}
                index={virtualRow.index}
                innerRef={virtualizer.measureElement}
                style={{
                  position: "absolute",
                  top: 0,
                  insetInlineStart: 0,
                  width: orientation === "vertical" ? "100%" : undefined,
                  height: orientation === "horizontal" ? "100%" : "auto",
                  transform:
                    orientation === "vertical"
                      ? `translateY(${virtualRow.start}px)`
                      : `translateX(${direction === "rtl" ? -virtualRow.start : virtualRow.start}px)`,
                }}
              />
            ))}
          </div>
        </div>
      );
    }

    return (
      <div
        ref={combinedRef}
        data-slot="timeline"
        data-orientation={orientation}
        data-layout={layout}
        className={cn("pm-timeline", className)}
      >
        {sortedEvents.map((event, index) => (
          <TimelineItem
            key={event.id}
            event={event}
            orientation={orientation}
            layout={layout}
            lineStyle={lineStyle}
            relativeTime={relativeTime}
            isLast={index === sortedEvents.length - 1}
            index={index}
          />
        ))}
      </div>
    );
  },
);

Timeline.displayName = "Timeline";

export default Timeline;
