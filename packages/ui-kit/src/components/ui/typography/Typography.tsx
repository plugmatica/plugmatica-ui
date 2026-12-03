import * as React from "react";
import { cn } from "../../../foundations/lib/cn";

export type TypographyTextSize = "xs" | "sm" | "md" | "lg" | "xl" | "2xl";

export type TypographyTextWeight = "regular" | "medium" | "semibold" | "bold";

export type TypographyTextColor =
  | "default"
  | "muted"
  | "subtle"
  | "primary"
  | "success"
  | "warning"
  | "danger"
  | "inherit";

export type TypographyTextLeading = "none" | "tight" | "base" | "relaxed";

export type TypographyTextElement =
  | "span"
  | "p"
  | "div"
  | "label"
  | "strong"
  | "small"
  | "h1"
  | "h2"
  | "h3"
  | "h4"
  | "h5"
  | "h6";

export interface TypographyTextProps extends React.HTMLAttributes<HTMLElement> {
  /** Native label association when `as="label"`. */
  htmlFor?: string;

  /**
   * Element rendered by Typography.Text.
   *
   * @defaultValue "span"
   */
  as?: TypographyTextElement;

  /**
   * Text size.
   *
   * @defaultValue "md"
   */
  size?: TypographyTextSize;

  /**
   * Font weight.
   *
   * @defaultValue "regular"
   */
  weight?: TypographyTextWeight;

  /**
   * Semantic text color.
   *
   * @defaultValue "default"
   */
  color?: TypographyTextColor;

  /**
   * Line height.
   *
   * @defaultValue "base"
   */
  leading?: TypographyTextLeading;

  /** Apply italic emphasis. */
  italic?: boolean;
  /** Underline text. */
  underline?: boolean;
  /** Text alignment; start/end follow the writing direction. */
  align?: "start" | "center" | "end" | "left" | "right";

  /**
   * Truncate overflowing text with ellipsis.
   *
   * Applies block display, overflow hidden, nowrap and text-overflow.
   *
   * @defaultValue false
   */
  truncate?: boolean;

  /**
   * Prevent text wrapping.
   *
   * @defaultValue false
   */
  nowrap?: boolean;
}

export const Text = React.forwardRef<HTMLElement, TypographyTextProps>(
  (
    {
      as = "span",
      className,
      size = "md",
      weight = "regular",
      color = "default",
      leading = "base",
      italic = false,
      underline = false,
      align,
      truncate = false,
      nowrap = false,
      ...props
    },
    ref,
  ) => {
    const Component = as as React.ElementType;
    return (
      <Component
        ref={ref}
        data-slot="typography-text"
        data-size={size}
        data-weight={weight}
        data-color={color}
        data-leading={leading}
        data-italic={italic ? "" : undefined}
        data-underline={underline ? "" : undefined}
        data-text-align={align}
        data-truncate={truncate ? "" : undefined}
        data-nowrap={nowrap ? "" : undefined}
        className={cn("pm-typography-text", className)}
        {...props}
      />
    );
  },
);

Text.displayName = "Typography.Text";

export const Typography = {
  Text,
};

export default Typography;
