import * as CheckboxPrimitive from "@radix-ui/react-checkbox";
import { CheckIcon } from "lucide-react";
import * as React from "react";
import { cn } from "../../../foundations/lib/cn";

export interface CheckboxProps extends CheckboxPrimitive.CheckboxProps {
  /**
   * Optional label text/content rendered to the right of the checkbox.
   */
  label?: React.ReactNode;

  /**
   * Optional secondary description shown under the label.
   */
  description?: React.ReactNode;

  /**
   * Optional icon/node used when checked.
   *
   * @defaultValue a check icon
   */
  indicator?: React.ReactNode;

  /**
   * Class applied to the outer field wrapper when `label` is provided.
   * Useful for spacing/layout in forms.
   */
  fieldClassName?: string;

  /**
   * Class applied to the label element.
   */
  labelClassName?: string;

  /**
   * Class applied to the description element.
   */
  descriptionClassName?: string;
}

/**
 * A token-driven checkbox built on top of Radix UI.
 *
 * - Without `label` / `description`, renders only the checkbox control.
 * - With `label` / `description`, renders a full field layout:
 *
 *   [ ] Label
 *       description
 */
export const Checkbox = React.forwardRef<
  React.ElementRef<typeof CheckboxPrimitive.Root>,
  CheckboxProps
>(
  (
    {
      className,
      label,
      description,
      indicator,
      fieldClassName,
      labelClassName,
      descriptionClassName,
      disabled,
      "aria-labelledby": externalLabelledBy,
      "aria-describedby": externalDescribedBy,
      ...props
    },
    forwardedRef,
  ) => {
    const innerRef =
      React.useRef<React.ElementRef<typeof CheckboxPrimitive.Root>>(null);

    React.useImperativeHandle(
      forwardedRef,
      // biome-ignore lint/style/noNonNullAssertion: ref is guaranteed after mount; required for Radix ref forwarding
      () => innerRef.current!,
      [],
    );

    const reactId = React.useId();
    const hasLabel = Boolean(label) || label === 0;
    const hasDescription = Boolean(description) || description === 0;
    const labelId = hasLabel ? `pm-checkbox-label-${reactId}` : undefined;
    const descriptionId = hasDescription
      ? `pm-checkbox-description-${reactId}`
      : undefined;
    // Keep consumer-supplied ARIA relations alongside the generated field IDs.
    const labelledBy =
      [labelId, externalLabelledBy].filter(Boolean).join(" ") || undefined;
    const describedBy =
      [descriptionId, externalDescribedBy].filter(Boolean).join(" ") ||
      undefined;

    const icon = indicator ?? <CheckIcon className="pm-checkbox-icon" />;
    const isDisabled = !!disabled;

    const control = (
      <CheckboxPrimitive.Root
        ref={innerRef}
        data-slot="checkbox"
        className={cn("pm-checkbox", className)}
        disabled={disabled}
        aria-labelledby={labelledBy}
        aria-describedby={describedBy}
        {...props}
      >
        <CheckboxPrimitive.Indicator
          data-slot="checkbox-indicator"
          className="pm-checkbox-indicator"
        >
          {icon}
        </CheckboxPrimitive.Indicator>
      </CheckboxPrimitive.Root>
    );

    // Primitive mode — just the checkbox box + tick
    if (!hasLabel && !hasDescription) {
      return control;
    }

    const align = hasLabel
      ? "label"
      : hasDescription
        ? "description"
        : undefined;

    // Field mode — checkbox + text, with aligned label/description
    return (
      // biome-ignore lint/a11y/noLabelWithoutControl: Radix checkbox is a button w/ role=checkbox; wrapping label provides click target.
      <label
        className={cn("pm-checkbox-field", fieldClassName)}
        data-disabled={isDisabled ? "true" : undefined}
        data-align={align}
      >
        {control}

        <span className="pm-checkbox-text">
          {hasLabel && (
            <span
              id={labelId}
              className={cn("pm-checkbox-label", labelClassName)}
            >
              {label}
            </span>
          )}
          {hasDescription && (
            <span
              id={descriptionId}
              className={cn("pm-checkbox-description", descriptionClassName)}
            >
              {description}
            </span>
          )}
        </span>
      </label>
    );
  },
);

Checkbox.displayName = "Checkbox";

export default Checkbox;
