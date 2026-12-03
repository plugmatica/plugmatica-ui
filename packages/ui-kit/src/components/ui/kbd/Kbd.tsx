import * as React from "react";
import { cn } from "../../../foundations/lib/cn";
import { KbdProps } from "./types";

/**
 * KBD component for displaying keyboard shortcuts.
 *
 * @public
 */
export const Kbd = React.forwardRef<HTMLElement, KbdProps>(
  (
    {
      className,
      variant = "default",
      size = "md",
      autoParse = true,
      separator = "+",
      keys,
      wrap,
      children,
      ...props
    },
    ref,
  ) => {
    const renderContent = () => {
      const parts =
        keys ??
        (autoParse && typeof children === "string"
          ? separator
            ? children.split(separator)
            : [children]
          : undefined);
      if (parts) {
        if (parts.length === 1) return parts[0].trim();
        return parts.map((part, index) => (
          <React.Fragment key={`${part}-${index}`}>
            <kbd className="pm-kbd-key">{part.trim()}</kbd>
            {index < parts.length - 1 && (
              <span className="pm-kbd-separator">{separator}</span>
            )}
          </React.Fragment>
        ));
      }
      return children;
    };

    return (
      <kbd
        ref={ref}
        data-slot="kbd"
        data-variant={variant}
        data-size={size}
        data-wrap={wrap ? "true" : undefined}
        className={cn("pm-kbd", className)}
        {...props}
      >
        {renderContent()}
      </kbd>
    );
  },
);

Kbd.displayName = "Kbd";

export default Kbd;
