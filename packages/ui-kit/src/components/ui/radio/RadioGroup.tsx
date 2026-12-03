/**
 * A token-driven radio group and radio item.
 * @category Inputs
 * @sidebar 5
 */

"use client";

import * as RadioGroupPrimitive from "@radix-ui/react-radio-group";
import * as React from "react";
import { cn } from "../../../foundations/lib/cn";
import { useInheritedDirection } from "../../../foundations/lib/useInheritedDirection";

export type RadioGroupProps = RadioGroupPrimitive.RadioGroupProps;

/**
 * Root radio group container.
 *
 * Inherits host writing direction unless explicitly overridden, keeping
 * Radix keyboard navigation and visible control order consistent.
 */
export const RadioGroup = React.forwardRef<
  React.ElementRef<typeof RadioGroupPrimitive.Root>,
  RadioGroupProps
>(({ className, dir, ...props }, ref) => {
  const root =
    React.useRef<React.ElementRef<typeof RadioGroupPrimitive.Root>>(null);
  const direction = useInheritedDirection(root, dir);
  React.useImperativeHandle(ref, () => root.current!, []);
  return (
    <RadioGroupPrimitive.Root
      ref={root}
      className={cn("pm-radio-group", className)}
      {...props}
      dir={direction}
    />
  );
});

RadioGroup.displayName = "RadioGroup";

export interface RadioProps extends RadioGroupPrimitive.RadioGroupItemProps {
  /**
   * Optional label text/content rendered to the right of the radio.
   */
  label?: React.ReactNode;

  /**
   * Optional secondary description shown under the label.
   */
  description?: React.ReactNode;
}

/**
 * A token-driven radio item built on top of Radix RadioGroup.Item.
 *
 * - Without `label` / `description`, renders only the control.
 * - With `label` / `description`, renders a full field layout:
 *
 *   (•) Label
 *        description
 */
export const Radio = React.forwardRef<
  React.ElementRef<typeof RadioGroupPrimitive.Item>,
  RadioProps
>(
  (
    {
      className,
      label,
      description,
      disabled,
      id,
      "aria-labelledby": ariaLabelledBy,
      "aria-describedby": ariaDescribedBy,
      ...props
    },
    ref,
  ) => {
    const generatedId = React.useId();
    const controlId = id ?? generatedId;
    const isDisabled = !!disabled;
    // React can render numeric 0 as meaningful label/description content.
    const hasLabel = Boolean(label) || label === 0;
    const hasDescription = Boolean(description) || description === 0;
    const labelId = `${controlId}-label`;
    const descriptionId = `${controlId}-description`;
    // Prefer the actual visible label over the label's combined text and help.
    // Respect a consumer's explicit aria-label or aria-labelledby precedence.
    const labelledBy =
      ariaLabelledBy ??
      (hasLabel && !props["aria-label"] ? labelId : undefined);
    // Keep caller-supplied help text while making the visible secondary text
    // available to assistive technology (the label still names the control).
    const describedBy =
      [ariaDescribedBy, hasDescription ? descriptionId : undefined]
        .filter(Boolean)
        .join(" ") || undefined;

    const control = (
      <RadioGroupPrimitive.Item
        ref={ref}
        id={controlId}
        data-slot="radio"
        className={cn("pm-radio", className)}
        disabled={disabled}
        {...props}
        aria-labelledby={labelledBy}
        aria-describedby={describedBy}
      >
        <RadioGroupPrimitive.Indicator
          data-slot="radio-indicator"
          className="pm-radio-indicator"
        >
          <span className="pm-radio-dot" />
        </RadioGroupPrimitive.Indicator>
      </RadioGroupPrimitive.Item>
    );

    // No label/description → just render the control itself
    if (!hasLabel && !hasDescription) {
      return control;
    }

    return (
      <div
        className="pm-radio-field"
        data-align={hasLabel ? "label" : "description"}
        data-disabled={isDisabled ? "true" : undefined}
      >
        {control}

        <label className="pm-radio-text" htmlFor={controlId}>
          {hasLabel && (
            <span id={labelId} className="pm-radio-label">
              {label}
            </span>
          )}
          {hasDescription && (
            <span id={descriptionId} className="pm-radio-description">
              {description}
            </span>
          )}
        </label>
      </div>
    );
  },
);

Radio.displayName = "Radio";

export default Radio;
