import { render, screen } from "@testing-library/react";
import * as React from "react";
import { describe, it, expect } from "vitest";
import { AgendaView } from "./AgendaView";

describe("AgendaView", () => {
  const events = [
    {
      id: "1",
      title: "Event A",
      start: new Date(2026, 1, 15, 10, 0),
      end: new Date(2026, 1, 15, 11, 0),
    },
    {
      id: "2",
      title: "Event B",
      start: new Date(2026, 1, 15, 14, 0),
      end: new Date(2026, 1, 15, 15, 0),
    },
    {
      id: "3",
      title: "Event C",
      start: new Date(2026, 1, 16, 9, 0),
      end: new Date(2026, 1, 16, 10, 0),
    },
  ];

  it("renders events grouped by date", () => {
    render(<AgendaView currentDate={new Date(2026, 1, 15)} events={events} />);

    expect(screen.getByText("Event A")).toBeInTheDocument();
    expect(screen.getByText("Event B")).toBeInTheDocument();
    expect(screen.getByText("Event C")).toBeInTheDocument();

    // Dates should also be rendered, but exact format may vary.
    // For example "Feb 15, 2026" or similar.
    // Let's assume we render "Sunday, Feb 15"
    const dateHeader1 = screen.getByText(/15 Feb/i);
    const dateHeader2 = screen.getByText(/16 Feb/i);
    expect(dateHeader1).toBeInTheDocument();
    expect(dateHeader2).toBeInTheDocument();
  });

  it("displays empty state when there are no events", () => {
    render(<AgendaView currentDate={new Date(2026, 1, 15)} events={[]} />);
    expect(screen.getByText(/No events/i)).toBeInTheDocument();
  });
});
