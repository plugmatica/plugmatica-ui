import * as React from "react";
import { cn } from "../../../foundations/lib/cn";

export type InputSize = "sm" | "md" | "lg";

type NativeInputProps = Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "size" | "dangerouslySetInnerHTML" | "prefix" | "suffix"
>;

export interface InputProps extends NativeInputProps {
  /**
   * Size preset of the input.
   * @defaultValue "md"
   */
  size?: InputSize;

  /**
   * Convenience prop to toggle invalid UI.
   * If provided, it sets `aria-invalid` for you.
   */
  invalid?: boolean;

  /**
   * Decorative element rendered inside the input, on the left.
   * Always aria-hidden.
   */
  prefix?: React.ReactNode;

  /**
   * Decorative element rendered inside the input, on the right.
   * Always aria-hidden.
   */
  suffix?: React.ReactNode;

  /**
   * Interactive element rendered inside the input, on the left.
   * Must provide its own accessible name.
   */
  startAction?: React.ReactNode;

  /**
   * Interactive element rendered inside the input, on the right.
   * Must provide its own accessible name.
   */
  endAction?: React.ReactNode;

  /**
   * Optional class applied to the wrapper (only rendered when adornments exist).
   */
  wrapperClassName?: string;
}

// React renders 0; a truthy test would hide a visible numeric adornment.
const hasAdornContent = (node: React.ReactNode) =>
  node !== null &&
  node !== undefined &&
  node !== false &&
  node !== true &&
  node !== "";

/**
 * A token-driven, semantic input.
 *
 * @example
 * ```tsx
 * <Input placeholder="Email" />
 * <Input size="lg" />
 * <Input invalid aria-describedby="email-error" />
 * <Input prefix={<SearchIcon />} />
 * <Input endAction={<Button aria-label="Clear">…</Button>} />
 * ```
 */
export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      className,
      wrapperClassName,
      size = "md",
      invalid,
      prefix,
      suffix,
      startAction,
      endAction,
      "aria-invalid": ariaInvalid,
      ...props
    },
    ref,
  ) => {
    // If aria-invalid is provided explicitly, it takes precedence over `invalid`.
    const computedAriaInvalid =
      ariaInvalid !== undefined ? ariaInvalid : invalid ? true : undefined;

    const hasPrefix = hasAdornContent(prefix);
    const hasSuffix = hasAdornContent(suffix);
    const hasStartAction = hasAdornContent(startAction);
    const hasEndAction = hasAdornContent(endAction);
    const hasWrapper = hasPrefix || hasSuffix || hasStartAction || hasEndAction;

    const inputEl = (
      <input
        ref={ref}
        data-size={size}
        className={cn("pm-input", className)}
        aria-invalid={computedAriaInvalid}
        {...props}
      />
    );

    // Preserve original DOM when no adornments are used
    if (!hasWrapper) return inputEl;

    return (
      <div
        className={cn("pm-input-wrap", wrapperClassName)}
        data-size={size}
        data-has-prefix={hasPrefix ? "" : undefined}
        data-has-suffix={hasSuffix ? "" : undefined}
        data-has-start-action={hasStartAction ? "" : undefined}
        data-has-end-action={hasEndAction ? "" : undefined}
      >
        {hasStartAction ? (
          <span className="pm-input-action pm-input-start-action">
            {startAction}
          </span>
        ) : null}

        {hasPrefix ? (
          <span className="pm-input-affix pm-input-prefix" aria-hidden="true">
            {prefix}
          </span>
        ) : null}

        {inputEl}

        {hasSuffix ? (
          <span className="pm-input-affix pm-input-suffix" aria-hidden="true">
            {suffix}
          </span>
        ) : null}

        {hasEndAction ? (
          <span className="pm-input-action pm-input-end-action">
            {endAction}
          </span>
        ) : null}
      </div>
    );
  },
);
Input.displayName = "Input";

export default Input;
