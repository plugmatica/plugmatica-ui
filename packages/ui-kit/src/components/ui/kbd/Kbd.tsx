import * as React from "react";
import { cn } from "../../../foundations/lib/cn";
import { KbdProps } from "./types";
import "./Kbd.css";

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
      children,
      ...props
    },
    ref,
  ) => {
    const renderContent = () => {
      if (autoParse && typeof children === "string") {
        const parts = separator ? children.split(separator) : [children];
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
