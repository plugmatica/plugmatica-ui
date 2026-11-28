/**
 * A responsive page/container wrapper.
 *
 * Use Container to center content and constrain max-width while keeping
 * consistent horizontal padding across your app.
 *
 * @category Layout
 * @sidebar 1
 */

import * as React from "react";
import { cn } from "../../../foundations/lib/cn";

export type ContainerSize = "sm" | "md" | "lg" | "xl" | "full";
export type ContainerPadding = "none" | "sm" | "md" | "lg";

export interface ContainerProps extends React.HTMLAttributes<HTMLDivElement> {
  /**
   * Max-width breakpoint for the container.
   *
   * @defaultValue "lg"
   */
  size?: ContainerSize;

  /**
   * Optional vertical padding scale.
   *
   * @defaultValue "md"
   */
  padding?: ContainerPadding;
}

/**
 * Root layout container.
 *
 * Centers children with a responsive maximum width and horizontal gutters.
 * The `padding` prop controls vertical spacing only; it does not change gutters.
 */
export const Container = React.forwardRef<HTMLDivElement, ContainerProps>(
  ({ className, size = "lg", padding = "md", ...props }, ref) => {
    return (
      <div
        ref={ref}
        data-slot="container"
        data-size={size}
        data-padding={padding}
        className={cn("pm-container", className)}
        {...props}
      />
    );
  },
);

Container.displayName = "Container";

export default Container;
