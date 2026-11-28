import * as React from "react";
import * as SliderPrimitive from "@radix-ui/react-slider";
import { cn } from "../../../foundations/lib/cn";

export interface SliderProps extends React.ComponentPropsWithoutRef<
  typeof SliderPrimitive.Root
> {
  /** Accessible names for individual thumbs, especially useful for ranges. */
  thumbAriaLabels?: readonly string[];
}

/** A token-driven slider component built on Radix UI. */
const Slider = React.forwardRef<
  React.ElementRef<typeof SliderPrimitive.Root>,
  SliderProps
>(
  (
    {
      className,
      thumbAriaLabels,
      "aria-label": ariaLabel,
      "aria-labelledby": ariaLabelledBy,
      "aria-describedby": ariaDescribedBy,
      "aria-invalid": ariaInvalid,
      "aria-required": ariaRequired,
      ...props
    },
    ref,
  ) => {
    const values = props.value ?? props.defaultValue ?? [0];
    return (
      <SliderPrimitive.Root
        ref={ref}
        className={cn("pm-slider", className)}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledBy}
        aria-describedby={ariaDescribedBy}
        aria-invalid={ariaInvalid}
        aria-required={ariaRequired}
        {...props}
      >
        <SliderPrimitive.Track className="pm-slider-track">
          <SliderPrimitive.Range className="pm-slider-range" />
        </SliderPrimitive.Track>
        {values.map((_, index) => (
          <SliderPrimitive.Thumb
            key={index}
            className="pm-slider-thumb"
            aria-label={
              thumbAriaLabels?.[index] ??
              (values.length === 1 ? ariaLabel : undefined)
            }
            aria-labelledby={
              thumbAriaLabels?.[index] ? undefined : ariaLabelledBy
            }
            aria-describedby={ariaDescribedBy}
            aria-invalid={ariaInvalid}
            aria-required={ariaRequired}
            aria-disabled={props.disabled || undefined}
          />
        ))}
      </SliderPrimitive.Root>
    );
  },
);

Slider.displayName = "Slider";

export { Slider };
