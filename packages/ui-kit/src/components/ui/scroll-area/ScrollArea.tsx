import * as React from "react";
import * as ScrollAreaPrimitive from "@radix-ui/react-scroll-area";
import { cn } from "../../../foundations/lib/cn";
import { resolveElementDirection } from "../../../foundations/lib/resolveDirection";
import { getHorizontalShadowVisibility } from "./scrollAreaShadows";

export interface ScrollAreaProps
  extends React.ComponentPropsWithoutRef<typeof ScrollAreaPrimitive.Root> {
  /** Axis or axes along which the component lays out or scrolls content. */
  orientation?: "vertical" | "horizontal" | "both";
  /** Controls whether scrollbars appear automatically or remain hidden. */
  visibility?: "auto" | "hidden";
  /** Shows an edge shadow to indicate additional scrollable content when true. */
  showShadow?: boolean;
  /** Explicit width, capped by the available inline space (numbers are CSS pixels). */
  width?: React.CSSProperties["width"];
  /** Explicit height (numbers are CSS pixels); bounds vertical scrolling. */
  height?: React.CSSProperties["height"];
  /** Accessibility attributes for the actual scrollable viewport, not the outer root. */
  viewportProps?: Pick<
    React.HTMLAttributes<HTMLDivElement>,
    "tabIndex" | "role" | "aria-label" | "aria-labelledby" | "aria-describedby"
  >;
}

export const ScrollArea = React.forwardRef<
  React.ElementRef<typeof ScrollAreaPrimitive.Root>,
  ScrollAreaProps
>(
  (
    {
      className,
      children,
      dir,
      orientation = "vertical",
      visibility = "auto",
      showShadow = false,
      width,
      height,
      viewportProps,
      style,
      ...props
    },
    ref,
  ) => {
    const [showTopShadow, setShowTopShadow] = React.useState(false);
    const [showBottomShadow, setShowBottomShadow] = React.useState(false);
    const [showLeftShadow, setShowLeftShadow] = React.useState(false);
    const [showRightShadow, setShowRightShadow] = React.useState(false);
    const viewportRef = React.useRef<HTMLDivElement>(null);

    const handleScroll = React.useCallback(() => {
      const viewport = viewportRef.current;
      if (!viewport || !showShadow) return;

      const {
        scrollTop,
        scrollHeight,
        clientHeight,
        scrollLeft,
        scrollWidth,
        clientWidth,
      } = viewport;
      const threshold = 4;
      const hasVertical = orientation === "vertical" || orientation === "both";
      const hasHorizontal =
        orientation === "horizontal" || orientation === "both";

      setShowTopShadow(hasVertical && scrollTop > threshold);
      setShowBottomShadow(
        hasVertical && scrollTop + clientHeight < scrollHeight - threshold,
      );
      const horizontalEdges = getHorizontalShadowVisibility({
        scrollLeft,
        scrollWidth,
        clientWidth,
        direction:
          dir === "rtl" || dir === "ltr"
            ? dir
            : resolveElementDirection(
                viewport.closest(".pm-scroll-area")?.parentElement ?? viewport,
              ),
      });
      setShowLeftShadow(hasHorizontal && horizontalEdges.left);
      setShowRightShadow(hasHorizontal && horizontalEdges.right);
    }, [orientation, showShadow, dir]);

    React.useEffect(() => {
      const viewport = viewportRef.current;
      if (!viewport || !showShadow) return;

      handleScroll();

      if (typeof ResizeObserver === "undefined") return;

      let resizeFrame: number | undefined;
      const scheduleShadowUpdate = () => {
        if (resizeFrame != null) return;
        const apply = () => {
          resizeFrame = undefined;
          handleScroll();
        };
        resizeFrame =
          typeof window.requestAnimationFrame === "function"
            ? window.requestAnimationFrame(apply)
            : window.setTimeout(apply, 0);
      };

      // Shadow state can affect rendered decoration around the viewport. Defer
      // React writes until the next frame rather than updating synchronously
      // from ResizeObserver delivery.
      const observer = new ResizeObserver(scheduleShadowUpdate);
      observer.observe(viewport);

      const content = viewport.firstElementChild;
      if (content) observer.observe(content);

      return () => {
        observer.disconnect();
        if (resizeFrame != null) {
          if (typeof window.cancelAnimationFrame === "function") {
            window.cancelAnimationFrame(resizeFrame);
          } else {
            window.clearTimeout(resizeFrame);
          }
        }
      };
    }, [showShadow, handleScroll]);

    const hasVertical = orientation === "vertical" || orientation === "both";
    const hasHorizontal =
      orientation === "horizontal" || orientation === "both";

    return (
      <ScrollAreaPrimitive.Root
        ref={ref}
        className={cn("pm-scroll-area", className)}
        data-orientation={orientation}
        dir={dir}
        style={
          width == null && height == null ? style : { width, height, ...style }
        }
        {...props}
      >
        {showShadow && hasVertical ? (
          <div
            aria-hidden="true"
            className={cn(
              "pm-scroll-area-shadow pm-scroll-area-shadow--top",
              showTopShadow && "pm-scroll-area-shadow--visible",
            )}
          />
        ) : null}
        {showShadow && hasHorizontal ? (
          <div
            aria-hidden="true"
            className={cn(
              "pm-scroll-area-shadow pm-scroll-area-shadow--left",
              showLeftShadow && "pm-scroll-area-shadow--visible",
            )}
          />
        ) : null}

        <ScrollAreaPrimitive.Viewport
          ref={viewportRef}
          className="pm-scroll-area-viewport"
          {...viewportProps}
          onScroll={showShadow ? handleScroll : undefined}
        >
          {children}
        </ScrollAreaPrimitive.Viewport>

        {showShadow && hasVertical ? (
          <div
            aria-hidden="true"
            className={cn(
              "pm-scroll-area-shadow pm-scroll-area-shadow--bottom",
              showBottomShadow && "pm-scroll-area-shadow--visible",
            )}
          />
        ) : null}
        {showShadow && hasHorizontal ? (
          <div
            aria-hidden="true"
            className={cn(
              "pm-scroll-area-shadow pm-scroll-area-shadow--right",
              showRightShadow && "pm-scroll-area-shadow--visible",
            )}
          />
        ) : null}

        {hasVertical && (
          <ScrollAreaPrimitive.Scrollbar
            orientation="vertical"
            className={cn(
              "pm-scroll-area-scrollbar",
              visibility === "hidden" && "pm-scroll-area-scrollbar--hidden",
            )}
          >
            <ScrollAreaPrimitive.Thumb className="pm-scroll-area-thumb" />
          </ScrollAreaPrimitive.Scrollbar>
        )}

        {hasHorizontal && (
          <ScrollAreaPrimitive.Scrollbar
            orientation="horizontal"
            className={cn(
              "pm-scroll-area-scrollbar",
              visibility === "hidden" && "pm-scroll-area-scrollbar--hidden",
            )}
          >
            <ScrollAreaPrimitive.Thumb className="pm-scroll-area-thumb" />
          </ScrollAreaPrimitive.Scrollbar>
        )}

        <ScrollAreaPrimitive.Corner className="pm-scroll-area-corner" />
      </ScrollAreaPrimitive.Root>
    );
  },
);
ScrollArea.displayName = "ScrollArea";
