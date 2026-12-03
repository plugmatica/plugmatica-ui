/**
 * A flex-based layout primitive for vertical or horizontal spacing.
 * @category Layout
 * @sidebar 1
 */

import * as React from "react";
import { cn } from "../../../foundations/lib/cn";

/**
 * Direction of the stack.
 * @public
 */
export type StackDirection = "column" | "row";

/**
 * Gap size between children.
 * @public
 */
export type StackGap = "none" | "xs" | "sm" | "md" | "lg" | "xl";

/**
 * Cross-axis alignment.
 * @public
 */
export type StackAlign = "start" | "center" | "end" | "stretch" | "baseline";

/**
 * Main-axis alignment.
 * @public
 */
export type StackJustify =
  | "start"
  | "center"
  | "end"
  | "between"
  | "around"
  | "evenly";

/**
 * Props for {@link Stack}.
 *
 * A thin wrapper around a flex container, using data attributes for styling.
 *
 * @example
 * ```tsx
 * <Stack gap="md">
 *   <Button>One</Button>
 *   <Button>Two</Button>
 * </Stack>
 * ```
 *
 * @public
 */
export interface StackProps extends React.HTMLAttributes<HTMLDivElement> {
  /**
   * Flex direction of the stack.
   *
   * @defaultValue "column"
   */
  direction?: StackDirection;

  /**
   * Spacing between items.
   *
   * @defaultValue "md"
   */
  gap?: StackGap;

  /**
   * Cross-axis alignment. Columns stretch by default; rows start-align.
   * Set "start" on a column to keep children content-sized.
   *
   * @defaultValue direction === "column" ? "stretch" : "start"
   */
  align?: StackAlign;

  /**
   * Main-axis alignment.
   *
   * @defaultValue "start"
   */
  justify?: StackJustify;

  /**
   * Whether children should wrap onto multiple lines.
   *
   * @defaultValue false
   */
  wrap?: boolean;

  /** Fill available inline space without a plugin-owned width rule. */
  fullWidth?: boolean;
  /** Set an explicit responsive width (numbers are CSS pixels); capped by available space. */
  width?: React.CSSProperties["width"];
  /** Set an explicit block height (numbers are CSS pixels) for bounded layouts. */
  height?: React.CSSProperties["height"];
  /** Grow into remaining flex space and allow content to shrink. */
  grow?: boolean;
  /** Allow long content to shrink below its intrinsic inline size. */
  shrink?: boolean;
  /** Token spacing around the content. Defaults to no added padding. */
  padding?: StackGap;
  /** Token spacing on the block axis, overriding padding on that axis. */
  paddingBlock?: StackGap;
  /** Token indentation from the logical inline start (supports RTL). */
  indent?: StackGap;
}

/**
 * Flex-based layout primitive for stacked content.
 *
 * @example
 * ```tsx
 * <Stack gap="lg" align="stretch">
 *   <Card>Block 1</Card>
 *   <Card>Block 2</Card>
 * </Stack>
 * ```
 *
 * @public
 */
export const Stack = React.forwardRef<HTMLDivElement, StackProps>(
  (
    {
      direction = "column",
      gap = "md",
      align,
      justify = "start",
      wrap = false,
      fullWidth = false,
      width,
      height,
      style,
      grow = false,
      shrink = false,
      padding,
      paddingBlock,
      indent,
      className,
      children,
      ...props
    },
    ref,
  ) => {
    return (
      <div
        ref={ref}
        data-direction={direction}
        data-gap={gap}
        data-align={align ?? (direction === "column" ? "stretch" : "start")}
        data-justify={justify}
        data-wrap={wrap ? "wrap" : "nowrap"}
        data-full-width={fullWidth ? "" : undefined}
        data-grow={grow ? "" : undefined}
        data-shrink={shrink || grow ? "" : undefined}
        data-padding={padding}
        data-padding-block={paddingBlock}
        data-indent={indent}
        className={cn("pm-stack", className)}
        style={
          width == null && height == null ? style : { width, height, ...style }
        }
        {...props}
      >
        {children}
      </div>
    );
  },
);

Stack.displayName = "Stack";

/**
 * A horizontal {@link Stack} shortcut.
 *
 * @example
 * ```tsx
 * <HStack gap="sm" align="center">
 *   <Avatar />
 *   <span>User name</span>
 * </HStack>
 * ```
 *
 * @public
 */
export const HStack = React.forwardRef<HTMLDivElement, StackProps>(
  (props, ref) => {
    const { direction, ...rest } = props;

    return <Stack ref={ref} direction="row" {...rest} />;
  },
);

HStack.displayName = "HStack";

export default Stack;
