import * as React from "react";
import * as ResizablePrimitive from "react-resizable-panels";
import { cn } from "../../../foundations/lib/cn";

const ResizableGroupContext = React.createContext<{
  direction: "horizontal" | "vertical";
} | null>(null);

/**
 * Props for ResizablePanelGroup.
 */
export interface ResizablePanelGroupProps
  extends ResizablePrimitive.GroupProps {
  /**
   * The direction of the panels.
   * Maps to the underlying `orientation` prop.
   */
  direction: "horizontal" | "vertical";
  /** Additional CSS class names applied to the resizable panel group root. */
  className?: string;
  /** Content rendered inside the resizable panel group. */
  children?: React.ReactNode;
}

/**
 * A container for resizable panels.
 */
export const ResizablePanelGroup = React.forwardRef<
  ResizablePrimitive.GroupImperativeHandle,
  ResizablePanelGroupProps
>(({ className, direction, children, ...props }, ref) => (
  <ResizableGroupContext.Provider value={{ direction }}>
    <ResizablePrimitive.Group
      {...props}
      groupRef={ref}
      orientation={direction}
      className={cn(
        "flex h-full w-full data-[panel-group-direction=vertical]:flex-col",
        className,
      )}
      data-panel-group-direction={direction}
    >
      {children}
    </ResizablePrimitive.Group>
  </ResizableGroupContext.Provider>
));
ResizablePanelGroup.displayName = "ResizablePanelGroup";

/**
 * Props for ResizablePanel.
 */
export interface ResizablePanelProps extends ResizablePrimitive.PanelProps {
  /** Additional CSS class names applied to the resizable panel root. */
  className?: string;
  /** Content rendered inside the resizable panel. */
  children?: React.ReactNode;
}

/**
 * A resizable panel.
 */
export const ResizablePanel = React.forwardRef<
  ResizablePrimitive.PanelImperativeHandle,
  ResizablePanelProps
>(({ className, children, ...props }, ref) => (
  <ResizablePrimitive.Panel
    {...props}
    panelRef={ref}
    className={cn("flex flex-col min-h-0 min-w-0", className)}
  >
    {children}
  </ResizablePrimitive.Panel>
));
ResizablePanel.displayName = "ResizablePanel";

/**
 * Props for ResizableHandle.
 */
export interface ResizableHandleProps
  extends ResizablePrimitive.SeparatorProps {
  /** Renders the visible drag handle affordance when true. */
  withHandle?: boolean;
  /** Additional CSS class names applied to the resizable handle root. */
  className?: string;
}

/**
 * A handle to resize panels.
 */
export const ResizableHandle = React.forwardRef<
  HTMLDivElement,
  ResizableHandleProps
>(({ withHandle, className, ...props }, ref) => {
  const context = React.useContext(ResizableGroupContext);
  const direction = context?.direction ?? "horizontal";

  return (
    <ResizablePrimitive.Separator
      {...props}
      elementRef={ref}
      aria-label={props["aria-label"] ?? "Resize panels"}
      className={cn(
        "pm-resizable-handle",
        className,
      )}
      data-direction={direction}
    >
      {withHandle && (
        <div aria-hidden="true" className="pm-resizable-grip z-10 flex items-center justify-center">
          <svg
            aria-hidden="true"
            focusable="false"
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="pm-resizable-grip-icon"
          >
            <path d="M9 17V7" />
            <path d="M15 17V7" />
          </svg>
        </div>
      )}
    </ResizablePrimitive.Separator>
  );
});
ResizableHandle.displayName = "ResizableHandle";
