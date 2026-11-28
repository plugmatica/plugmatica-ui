/**
 * A token-driven, semantic textarea component.
 * @category Inputs
 * @sidebar 6
 */

import * as React from "react";
import { useControllableState } from "../../../foundations/hooks/useControllableState";
import { cn } from "../../../foundations/lib/cn";
import { useUiI18n } from "../../../i18n";

export type TextareaSize = "sm" | "md" | "lg";

export interface TextareaProps extends Omit<
  React.TextareaHTMLAttributes<HTMLTextAreaElement>,
  "size" | "value" | "defaultValue" | "onChange"
> {
  /**
   * Controlled value.
   */
  value?: string;

  /**
   * Uncontrolled default value.
   */
  defaultValue?: string;

  /**
   * Callback when value changes.
   */
  onChange?: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;

  /**
   * Size preset of the textarea.
   *
   * @defaultValue "md"
   */
  size?: TextareaSize;

  /**
   * Convenience prop to toggle invalid UI.
   * If provided, it sets `aria-invalid` for you.
   */
  invalid?: boolean;

  /**
   * Whether to show the character count.
   * Requires `maxLength` to show "current / max".
   *
   * @defaultValue false
   */
  showCount?: boolean;

  /**
   * Whether to automatically resize the height based on content.
   *
   * @defaultValue false
   */
  autoResize?: boolean;

  /**
   * Minimum rows when `autoResize` is true.
   * @defaultValue 3
   */
  minRows?: number;

  /**
   * Maximum rows when `autoResize` is true.
   */
  maxRows?: number;

  /**
   * Minimum number of characters.
   */
  minLength?: number;
}

/**
 * A token-driven, semantic textarea with optional smart features (count, auto-resize).
 *
 * @example
 * ```tsx
 * <Textarea placeholder="Write a message..." showCount maxLength={100} autoResize />
 * ```
 */
export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  (
    {
      className,
      size = "md",
      invalid,
      showCount = false,
      autoResize = false,
      minRows = 3,
      maxRows,
      value,
      defaultValue,
      onChange,
      minLength,
      maxLength,
      onBlur,
      "aria-invalid": ariaInvalid,
      "aria-describedby": ariaDescribedBy,
      ...props
    },
    ref,
  ) => {
    const { t } = useUiI18n();
    const [internalValue, setInternalValue] = useControllableState({
      value,
      defaultValue: defaultValue ?? "",
    });

    const [isTouched, setIsTouched] = React.useState(false);
    const generatedId = React.useId();

    const textareaRef = React.useRef<HTMLTextAreaElement | null>(null);
    React.useImperativeHandle(
      ref,
      () => textareaRef.current as HTMLTextAreaElement,
    );

    const isUnderMin =
      minLength !== undefined &&
      (internalValue ?? "").length > 0 &&
      (internalValue ?? "").length < minLength;

    const shouldShowError = isTouched && isUnderMin;

    const computedAriaInvalid =
      typeof ariaInvalid !== "undefined"
        ? ariaInvalid
        : invalid || shouldShowError || undefined;

    // Keep consumer help, character count, and the generated validation
    // message in the control's accessible description without changing layout.
    const countId = `${generatedId}-count`;
    const errorId = `${generatedId}-error`;
    const describedBy = [
      ariaDescribedBy,
      showCount ? countId : undefined,
      shouldShowError ? errorId : undefined,
    ].filter(Boolean).join(" ") || undefined;

    // Auto-resize logic
    React.useLayoutEffect(() => {
      if (!autoResize || !textareaRef.current) return;

      const textarea = textareaRef.current;
      textarea.style.height = "auto";

      const computedStyle = window.getComputedStyle(textarea);
      const lineHeight = Number.parseFloat(computedStyle.lineHeight) || 24;
      const chromeHeight =
        (Number.parseFloat(computedStyle.paddingTop) || 0) +
        (Number.parseFloat(computedStyle.paddingBottom) || 0) +
        (Number.parseFloat(computedStyle.borderTopWidth) || 0) +
        (Number.parseFloat(computedStyle.borderBottomWidth) || 0);

      const minHeight = minRows * lineHeight + chromeHeight;
      const maxHeight = maxRows
        ? maxRows * lineHeight + chromeHeight
        : Infinity;

      const newHeight = Math.min(
        Math.max(textarea.scrollHeight, minHeight),
        maxHeight,
      );
      textarea.style.height = `${newHeight}px`;
    }, [internalValue, autoResize, size, minRows, maxRows]);

    const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      setInternalValue(e.target.value);
      onChange?.(e);
    };

    const handleBlur = (e: React.FocusEvent<HTMLTextAreaElement>) => {
      setIsTouched(true);
      onBlur?.(e);
    };

    return (
      <div className="pm-textarea-group" data-size={size}>
        <div className="pm-textarea-wrapper">
          <textarea
            ref={textareaRef}
            data-size={size}
            data-auto-resize={autoResize ? "" : undefined}
            className={cn("pm-textarea", className)}
            aria-invalid={
              computedAriaInvalid as React.AriaAttributes["aria-invalid"]
            }
            aria-describedby={describedBy}
            value={internalValue ?? ""}
            onChange={handleChange}
            onBlur={handleBlur}
            maxLength={maxLength}
            minLength={minLength}
            {...props}
          />
          {showCount && (
            <div
              className="pm-textarea-count"
              id={countId}
              data-error={shouldShowError ? "true" : undefined}
            >
              {(internalValue ?? "").length}
              {maxLength !== undefined && ` / ${maxLength}`}
            </div>
          )}
        </div>
        {shouldShowError && (
          <div className="pm-textarea-error-message" id={errorId} role="alert">
            {t("textarea.minimumCharacters", { count: minLength })}
          </div>
        )}
      </div>
    );
  },
);

Textarea.displayName = "Textarea";

export default Textarea;
