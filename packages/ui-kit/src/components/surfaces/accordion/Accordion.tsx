import * as React from "react";
import * as AccordionPrimitive from "@radix-ui/react-accordion";
import { ChevronDown } from "lucide-react";
import { cn } from "../../../foundations/lib/cn";

export interface AccordionItem {
  /**
   * The label shown in the accordion trigger.
   */
  label: React.ReactNode;
  /**
   * Unique value for the item.
   */
  value: string;
  /**
   * Content to display when the item is expanded.
   */
  content: React.ReactNode;
  /**
   * Whether the item is disabled.
   */
  disabled?: boolean;
}

export type AccordionProps = (
  | AccordionPrimitive.AccordionSingleProps
  | AccordionPrimitive.AccordionMultipleProps
) & {
  /**
   * Array of accordion items.
   */
  items: AccordionItem[];
  /** Position of the disclosure chevron relative to the label. Defaults to end. */
  chevronPosition?: "start" | "end";
  /**
   * Optional className for the accordion items.
   */
  itemClassName?: string;
  /**
   * Optional className for the accordion triggers.
   */
  triggerClassName?: string;
  /**
   * Optional className for the accordion content containers.
   */
  contentClassName?: string;
};

/**
 * High-level Accordion component.
 *
 * @example
 * ```tsx
 * <Accordion
 *   type="single"
 *   collapsible
 *   items={[
 *     { label: 'Is it accessible?', value: 'item-1', content: 'Yes. It adheres to the WAI-ARIA design pattern.' },
 *     { label: 'Is it styled?', value: 'item-2', content: 'Yes. It comes with default styles that match the other components' aesthetic.' },
 *   ]}
 * />
 * ```
 */
export const Accordion = React.forwardRef<
  React.ElementRef<typeof AccordionPrimitive.Root>,
  AccordionProps
>(
  (
    {
      items,
      chevronPosition = "end",
      className,
      itemClassName,
      triggerClassName,
      contentClassName,
      ...props
    },
    ref,
  ) => {
    return (
      <AccordionPrimitive.Root
        ref={ref}
        className={cn("pm-accordion", className)}
        {...props}
        data-chevron-position={chevronPosition}
      >
        {items.map((item) => (
          <AccordionPrimitive.Item
            key={item.value}
            value={item.value}
            disabled={item.disabled}
            className={cn("pm-accordion-item", itemClassName)}
          >
            <AccordionPrimitive.Header className="pm-accordion-header">
              <AccordionPrimitive.Trigger
                className={cn("pm-accordion-trigger", triggerClassName)}
              >
                {item.label}
                <ChevronDown
                  className="pm-accordion-chevron"
                  aria-hidden="true"
                />
              </AccordionPrimitive.Trigger>
            </AccordionPrimitive.Header>
            <AccordionPrimitive.Content
              className={cn("pm-accordion-content", contentClassName)}
            >
              <div className="pm-accordion-content-inner">{item.content}</div>
            </AccordionPrimitive.Content>
          </AccordionPrimitive.Item>
        ))}
      </AccordionPrimitive.Root>
    );
  },
);

Accordion.displayName = "Accordion";

export default Accordion;
