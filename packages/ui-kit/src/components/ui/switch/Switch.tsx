/**
 * A token-driven, semantic switch component.
 * @category Inputs
 * @sidebar 4
 */

import * as SwitchPrimitive from "@radix-ui/react-switch";
import * as React from "react";
import { cn } from "../../../foundations/lib/cn";

export interface SwitchProps extends SwitchPrimitive.SwitchProps {
  /**
   * Optional label text/content rendered to the right of the switch.
   */
  label?: React.ReactNode;

  /**
   * Optional secondary description shown under the label.
   */
  description?: React.ReactNode;
}

/**
 * A token-driven switch built on top of Radix UI.
 *
 * - Without `label` / `description`, renders only the switch control.
 * - With `label` / `description`, renders a full field layout:
 *
 *   [◉] Label
 *        description
 */
export const Switch = React.forwardRef<
  React.ElementRef<typeof SwitchPrimitive.Root>,
  SwitchProps
>(
  (
    {
      className,
      label,
      description,
      disabled,
      id,
      "aria-label": ariaLabel,
      "aria-labelledby": ariaLabelledBy,
      "aria-describedby": ariaDescribedBy,
      ...props
    },
    forwardedRef,
  ) => {
    const generatedId = React.useId();
    const hasLabel = Boolean(label) || label === 0;
    const hasDescription = Boolean(description) || description === 0;
    // Bare switches remain bare; field IDs provide stable references for the
    // text that actually names/describes the button-based Radix switch.
    const controlId =
      id ?? (hasLabel || hasDescription ? generatedId : undefined);
    const labelId = hasLabel ? `${controlId}-label` : undefined;
    const descriptionId = hasDescription
      ? `${controlId}-description`
      : undefined;
    // Explicit caller names take precedence. Description must not become part
    // of the accessible name, but must remain available as help text.
    const labelledBy =
      ariaLabelledBy ?? (hasLabel && !ariaLabel ? labelId : undefined);
    const describedBy =
      [ariaDescribedBy, descriptionId].filter(Boolean).join(" ") || undefined;

    const control = (
      <SwitchPrimitive.Root
        ref={forwardedRef}
        id={controlId}
        data-slot="switch"
        className={cn("pm-switch", className)}
        disabled={disabled}
        {...props}
        aria-label={ariaLabel}
        aria-labelledby={labelledBy}
        aria-describedby={describedBy}
      >
        <SwitchPrimitive.Thumb
          data-slot="switch-thumb"
          className="pm-switch-thumb"
        />
      </SwitchPrimitive.Root>
    );

    if (!hasLabel && !hasDescription) return control;

    // The wrapping label keeps the existing generous pointer target and text
    // click behaviour; explicit ARIA links keep name/help responsibilities
    // separate for assistive technology.
    return (
      <label
        className="pm-switch-field"
        data-align={hasLabel ? "label" : "description"}
        data-disabled={disabled ? "true" : undefined}
      >
        {control}
        <span className="pm-switch-text">
          {hasLabel && (
            <span id={labelId} className="pm-switch-label">
              {label}
            </span>
          )}
          {hasDescription && (
            <span id={descriptionId} className="pm-switch-description">
              {description}
            </span>
          )}
        </span>
      </label>
    );
  },
);

Switch.displayName = "Switch";

export default Switch;
