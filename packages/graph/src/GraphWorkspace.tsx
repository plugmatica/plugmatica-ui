import {
  nextCompactGraphSheet,
  type CompactGraphSheet,
} from "./graphWorkspacePresentation";
import {
  Button,
  Icon,
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
  Stack,
} from "@plugmatica/ui-kit";
import * as React from "react";

export type GraphWorkspaceProps = {
  /** Header content for the left tool/palette rail. */
  paletteHeader?: React.ReactNode;
  /** Search/filter controls rendered below the palette header. */
  paletteToolbar?: React.ReactNode;
  /** Scrollable palette/tool content. */
  palette: React.ReactNode;
  /** Header content above the central graph surface. */
  canvasHeader?: React.ReactNode;
  /** Interactive graph surface. */
  canvas: React.ReactNode;
  /** Non-interactive status notice positioned above the graph in either layout. */
  canvasNotice?: React.ReactNode;
  /** Optional compact status/actions row beneath the central graph surface. */
  canvasFooter?: React.ReactNode;
  /** Optional header content for the inspector rail. */
  inspectorHeader?: React.ReactNode;
  /** Scrollable inspector/diagnostics content. */
  inspector: React.ReactNode;
  /** Optional accessible label for the overall graph workspace. */
  ariaLabel?: string;
  /** Compact-workspace label for the palette sheet button/title. */
  paletteLabel?: string;
  /** Compact-workspace label for the inspector sheet button/title. */
  inspectorLabel?: string;
  /** Accessible label for compact-sheet close controls. */
  closeLabel?: string;
  /** Accessible label/title for the desktop palette collapse/expand control. */
  paletteToggleLabel?: string;
  /** Accessible label/title for the desktop inspector collapse/expand control. */
  inspectorToggleLabel?: string;
  /** Whether the desktop palette can be collapsed. */
  paletteCollapsible?: boolean;
  /** Whether the desktop inspector can be collapsed. */
  inspectorCollapsible?: boolean;
  /** Controlled desktop palette visibility. */
  paletteOpen?: boolean;
  /** Initial desktop palette visibility when uncontrolled. */
  defaultPaletteOpen?: boolean;
  /** Called when desktop palette visibility changes. */
  onPaletteOpenChange?: (open: boolean) => void;
  /** Controlled desktop inspector visibility. */
  inspectorOpen?: boolean;
  /** Initial desktop inspector visibility when uncontrolled. */
  defaultInspectorOpen?: boolean;
  /** Called when desktop inspector visibility changes. */
  onInspectorOpenChange?: (open: boolean) => void;
  /** Render floating midpoint controls for collapsed desktop rails. Defaults to true. */
  showCollapsedRailControls?: boolean;
  /** Width below which side rails move into UI Kit sheets. Defaults to 960px. */
  compactBreakpoint?: number;
};

function useCompactWorkspace(
  breakpoint: number,
  workspaceRef: React.RefObject<HTMLElement | null>,
) {
  const [compact, setCompact] = React.useState(false);
  React.useLayoutEffect(() => {
    if (typeof window === "undefined") return;
    const element = workspaceRef.current;
    if (!element) return;
    const query = window.matchMedia(`(max-width: ${breakpoint - 1}px)`);
    const update = () => {
      const width = element.getBoundingClientRect().width;
      // A hidden or not-yet-measured workspace falls back to the viewport.
      // ResizeObserver re-evaluates it when it becomes visible.
      setCompact(query.matches || (width > 0 && width < breakpoint));
    };
    // Measure the initial layout before paint. Subsequent resize notifications
    // must not synchronously replace the observed layout (desktop panels or
    // compact sheets) during ResizeObserver delivery.
    let frame: number | null = null;
    const scheduleUpdate = () => {
      if (frame !== null) return;
      frame = window.requestAnimationFrame(() => {
        frame = null;
        update();
      });
    };
    update();
    query.addEventListener("change", scheduleUpdate);
    window.addEventListener("resize", scheduleUpdate);
    const observer =
      typeof ResizeObserver === "undefined"
        ? null
        : new ResizeObserver(scheduleUpdate);
    observer?.observe(element);
    return () => {
      observer?.disconnect();
      query.removeEventListener("change", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
      if (frame !== null) window.cancelAnimationFrame(frame);
    };
  }, [breakpoint, workspaceRef]);
  return compact;
}

function useControllableVisibility({
  value,
  defaultValue,
  onChange,
}: {
  value?: boolean;
  defaultValue: boolean;
  onChange?: (open: boolean) => void;
}) {
  const [internal, setInternal] = React.useState(defaultValue);
  const open = value ?? internal;
  const setOpen = React.useCallback(
    (next: boolean) => {
      if (value === undefined) setInternal(next);
      onChange?.(next);
    },
    [onChange, value],
  );
  return [open, setOpen] as const;
}

/**
 * Generic three-pane graph-authoring workspace.
 *
 * Domain plugins provide palette, canvas and inspector content while this package
 * owns resizable desktop layout, collapsible side rails and UI Kit sheet-based
 * compact behaviour.
 */
export function GraphWorkspace({
  paletteHeader,
  paletteToolbar,
  palette,
  canvasHeader,
  canvas,
  canvasNotice,
  canvasFooter,
  inspectorHeader,
  inspector,
  ariaLabel,
  paletteLabel = "Nodes",
  inspectorLabel = "Inspector",
  closeLabel = "Close",
  paletteToggleLabel = paletteLabel,
  inspectorToggleLabel = inspectorLabel,
  paletteCollapsible = false,
  inspectorCollapsible = false,
  paletteOpen,
  defaultPaletteOpen = true,
  onPaletteOpenChange,
  inspectorOpen,
  defaultInspectorOpen = true,
  onInspectorOpenChange,
  showCollapsedRailControls = true,
  compactBreakpoint = 960,
}: GraphWorkspaceProps) {
  const workspaceRef = React.useRef<HTMLElement | null>(null);
  const compact = useCompactWorkspace(compactBreakpoint, workspaceRef);
  const [availableHeight, setAvailableHeight] = React.useState<number | null>(
    null,
  );
  const [compactSheet, setCompactSheet] =
    React.useState<CompactGraphSheet>(null);
  const [desktopPaletteOpen, setDesktopPaletteOpen] = useControllableVisibility(
    {
      value: paletteOpen,
      defaultValue: defaultPaletteOpen,
      onChange: onPaletteOpenChange,
    },
  );
  const [desktopInspectorOpen, setDesktopInspectorOpen] =
    useControllableVisibility({
      value: inspectorOpen,
      defaultValue: defaultInspectorOpen,
      onChange: onInspectorOpenChange,
    });
  const showPalette = !paletteCollapsible || desktopPaletteOpen;
  const showInspector = !inspectorCollapsible || desktopInspectorOpen;

  React.useEffect(() => {
    // Compact sheets are opened only by their toolbar buttons, never by the
    // desktop rails' controlled/default visibility. Dismiss on desktop entry.
    if (!compact) setCompactSheet(null);
  }, [compact]);

  React.useLayoutEffect(() => {
    if (typeof window === "undefined") return;
    const element = workspaceRef.current;
    if (!element) return;

    let frame: number | null = null;
    const measure = () => {
      const top = element.getBoundingClientRect().top;
      const next = Math.max(360, Math.floor(window.innerHeight - top - 12));
      setAvailableHeight((current) => (current === next ? current : next));
    };
    const scheduleMeasure = () => {
      if (frame !== null) return;
      frame = window.requestAnimationFrame(() => {
        frame = null;
        measure();
      });
    };

    // Resolve the viewport height in the same pre-paint layout phase as the
    // compact breakpoint, rather than first mounting an observed canvas at
    // its CSS fallback height and resizing it on the next frame.
    measure();
    window.addEventListener("resize", scheduleMeasure);
    const observer =
      typeof ResizeObserver === "undefined"
        ? null
        : new ResizeObserver(scheduleMeasure);
    if (element.parentElement) observer?.observe(element.parentElement);
    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", scheduleMeasure);
      if (frame !== null) window.cancelAnimationFrame(frame);
    };
  }, [compact, showPalette, showInspector]);

  const canvasContent = (
    <>
      {canvas}
      {canvasNotice ? (
        <div className="pm-graph-workspace__notice" role="status">
          {canvasNotice}
        </div>
      ) : null}
    </>
  );

  if (compact) {
    return (
      <section
        ref={workspaceRef}
        className="pm-graph-workspace pm-graph-workspace--compact"
        aria-label={ariaLabel}
        style={availableHeight ? { height: availableHeight } : undefined}
      >
        <div className="pm-graph-workspace__compact-toolbar">
          <Stack direction="row" justify="between" align="center" gap="sm" wrap>
            <Button
              variant="outlined"
              size="sm"
              density="compact"
              leading={<Icon name="PanelLeft" size={16} />}
              onClick={() => {
                setCompactSheet("palette");
              }}
            >
              {paletteLabel}
            </Button>
            <Button
              variant="outlined"
              size="sm"
              density="compact"
              leading={<Icon name="PanelRight" size={16} />}
              onClick={() => {
                setCompactSheet("inspector");
              }}
            >
              {inspectorLabel}
            </Button>
          </Stack>
        </div>
        {canvasHeader ? (
          <div className="pm-graph-workspace__header pm-graph-workspace__canvas-header">
            {canvasHeader}
          </div>
        ) : null}
        <div className="pm-graph-workspace__canvas">{canvasContent}</div>
        {canvasFooter ? (
          <div className="pm-graph-workspace__footer pm-graph-workspace__canvas-footer">
            {canvasFooter}
          </div>
        ) : null}

        <Sheet
          open={compactSheet === "palette"}
          onOpenChange={(open) =>
            setCompactSheet((current) =>
              nextCompactGraphSheet(current, "palette", open),
            )
          }
        >
          <SheetContent side="left" className="pm-graph-workspace__sheet">
            <SheetHeader>
              <Stack direction="row" justify="between" align="center" gap="sm">
                <SheetTitle>{paletteLabel}</SheetTitle>
                <SheetClose asChild>
                  <Button
                    variant="text"
                    size="sm"
                    leading={<Icon name="X" size={16} />}
                    aria-label={closeLabel}
                  />
                </SheetClose>
              </Stack>
            </SheetHeader>
            <div className="pm-graph-workspace__sheet-body">
              {paletteHeader ? (
                <div className="pm-graph-workspace__sheet-header">
                  {paletteHeader}
                </div>
              ) : null}
              {paletteToolbar ? (
                <div className="pm-graph-workspace__toolbar">
                  {paletteToolbar}
                </div>
              ) : null}
              <div className="pm-graph-workspace__scroll pm-graph-workspace__palette">
                {palette}
              </div>
            </div>
          </SheetContent>
        </Sheet>

        <Sheet
          open={compactSheet === "inspector"}
          onOpenChange={(open) =>
            setCompactSheet((current) =>
              nextCompactGraphSheet(current, "inspector", open),
            )
          }
        >
          <SheetContent side="right" className="pm-graph-workspace__sheet">
            <SheetHeader>
              <Stack direction="row" justify="between" align="center" gap="sm">
                <SheetTitle>{inspectorLabel}</SheetTitle>
                <SheetClose asChild>
                  <Button
                    variant="text"
                    size="sm"
                    leading={<Icon name="X" size={16} />}
                    aria-label={closeLabel}
                  />
                </SheetClose>
              </Stack>
            </SheetHeader>
            <div className="pm-graph-workspace__sheet-body">
              {inspectorHeader ? (
                <div className="pm-graph-workspace__sheet-header">
                  {inspectorHeader}
                </div>
              ) : null}
              <div className="pm-graph-workspace__scroll pm-graph-workspace__inspector">
                {inspector}
              </div>
            </div>
          </SheetContent>
        </Sheet>
      </section>
    );
  }

  return (
    <section
      ref={workspaceRef}
      className="pm-graph-workspace"
      aria-label={ariaLabel}
      style={availableHeight ? { height: availableHeight } : undefined}
    >
      {showCollapsedRailControls && !showPalette ? (
        <div className="pm-graph-workspace__collapsed-rail" data-side="left">
          <Button
            variant="text"
            size="sm"
            leading={<Icon name="ChevronRight" size={16} />}
            aria-label={paletteToggleLabel}
            title={paletteToggleLabel}
            onClick={() => setDesktopPaletteOpen(true)}
          />
        </div>
      ) : null}

      <ResizablePanelGroup
        direction="horizontal"
        className="pm-graph-workspace__panels"
      >
        {showPalette ? (
          <>
            <ResizablePanel
              id="palette"
              defaultSize="16%"
              minSize="12%"
              maxSize="24%"
              className="pm-graph-workspace__rail"
            >
              {paletteHeader || paletteCollapsible ? (
                <div className="pm-graph-workspace__header pm-graph-workspace__rail-header">
                  <div className="pm-graph-workspace__rail-header-content">
                    {paletteHeader}
                  </div>
                  {paletteCollapsible ? (
                    <Button
                      variant="text"
                      size="sm"
                      leading={<Icon name="ChevronLeft" size={16} />}
                      aria-label={paletteToggleLabel}
                      title={paletteToggleLabel}
                      onClick={() => setDesktopPaletteOpen(false)}
                    />
                  ) : null}
                </div>
              ) : null}
              {paletteToolbar ? (
                <div className="pm-graph-workspace__toolbar">
                  {paletteToolbar}
                </div>
              ) : null}
              <div className="pm-graph-workspace__scroll pm-graph-workspace__palette">
                {palette}
              </div>
            </ResizablePanel>
            <ResizableHandle withHandle />
          </>
        ) : null}

        <ResizablePanel
          id="canvas"
          defaultSize="60%"
          minSize="42%"
          className="pm-graph-workspace__canvas-pane"
        >
          {canvasHeader ? (
            <div className="pm-graph-workspace__header pm-graph-workspace__canvas-header">
              {canvasHeader}
            </div>
          ) : null}
          <div className="pm-graph-workspace__canvas">{canvasContent}</div>
          {canvasFooter ? (
            <div className="pm-graph-workspace__footer pm-graph-workspace__canvas-footer">
              {canvasFooter}
            </div>
          ) : null}
        </ResizablePanel>

        {showInspector ? (
          <>
            <ResizableHandle withHandle />
            <ResizablePanel
              id="inspector"
              defaultSize="24%"
              minSize="20%"
              maxSize="40%"
              className="pm-graph-workspace__rail"
            >
              {inspectorHeader || inspectorCollapsible ? (
                <div className="pm-graph-workspace__header pm-graph-workspace__rail-header">
                  <div className="pm-graph-workspace__rail-header-content">
                    {inspectorHeader}
                  </div>
                  {inspectorCollapsible ? (
                    <Button
                      variant="text"
                      size="sm"
                      leading={<Icon name="ChevronRight" size={16} />}
                      aria-label={inspectorToggleLabel}
                      title={inspectorToggleLabel}
                      onClick={() => setDesktopInspectorOpen(false)}
                    />
                  ) : null}
                </div>
              ) : null}
              <div className="pm-graph-workspace__scroll pm-graph-workspace__inspector">
                {inspector}
              </div>
            </ResizablePanel>
          </>
        ) : null}
      </ResizablePanelGroup>

      {showCollapsedRailControls && !showInspector ? (
        <div className="pm-graph-workspace__collapsed-rail" data-side="right">
          <Button
            variant="text"
            size="sm"
            leading={<Icon name="ChevronLeft" size={16} />}
            aria-label={inspectorToggleLabel}
            title={inspectorToggleLabel}
            onClick={() => setDesktopInspectorOpen(true)}
          />
        </div>
      ) : null}
    </section>
  );
}
