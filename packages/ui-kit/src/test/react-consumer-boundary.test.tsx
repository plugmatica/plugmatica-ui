import {
  DndContext,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { getCoreRowModel, useReactTable } from "@tanstack/react-table";
import { useVirtualizer } from "@tanstack/react-virtual";
import { render, screen } from "@testing-library/react";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import {
  ResizablePanel,
  ResizablePanelGroup,
} from "../components/layout/resizable/Resizable";

/** Installed-workspace canaries: a source-only scan cannot prove hook identity. */
describe("UI Kit React hook dependency boundary", () => {
  it("renders an actual DnD sensor hook through the DOM renderer", () => {
    function Probe() {
      const sensors = useSensors(useSensor(PointerSensor));
      return (
        <DndContext sensors={sensors}>
          <span>DnD ready</span>
        </DndContext>
      );
    }
    render(<Probe />);
    expect(screen.getByText("DnD ready")).toBeInTheDocument();
  });

  it("renders TanStack Table hooks without a second React dispatcher", () => {
    function Probe() {
      const table = useReactTable({
        data: [],
        columns: [],
        getCoreRowModel: getCoreRowModel(),
      });
      return <span>Rows: {table.getRowModel().rows.length}</span>;
    }
    render(<Probe />);
    expect(screen.getByText("Rows: 0")).toBeInTheDocument();
  });

  it("renders TanStack Virtual's hooks using the shared renderer", () => {
    function Probe() {
      const virtualizer = useVirtualizer({
        count: 0,
        getScrollElement: () => null,
        estimateSize: () => 36,
      });
      return <span>Virtual items: {virtualizer.getVirtualItems().length}</span>;
    }
    render(<Probe />);
    expect(screen.getByText("Virtual items: 0")).toBeInTheDocument();
  });

  it("renders the real resizable-panel hook owner", () => {
    render(
      <ResizablePanelGroup direction="horizontal">
        <ResizablePanel id="left" defaultSize="100%">
          Panel ready
        </ResizablePanel>
      </ResizablePanelGroup>,
    );
    expect(screen.getByText("Panel ready")).toBeInTheDocument();
  });

  it("imports the native React DOM server entry instead of an index.js/server alias", () => {
    expect(renderToStaticMarkup(<strong>SSR ready</strong>)).toContain(
      "SSR ready",
    );
  });
});
