import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import * as React from "react";
import { describe, expect, it, vi } from "vitest";
import { MonthView } from "./MonthView";
import type { CalendarEvent } from "./types";

const currentDate = new Date(2026, 1, 15);

describe("MonthView", () => {
  it("renders days and events", () => {
    const events: CalendarEvent[] = [
      {
        id: "1",
        title: "Test Event 1",
        start: new Date(2026, 1, 15, 10, 0),
        end: new Date(2026, 1, 15, 11, 0),
      },
    ];
    render(<MonthView currentDate={currentDate} events={events} />);
    expect(screen.getByRole("grid")).toHaveAccessibleName("February 2026");
    expect(screen.getByText("Test Event 1")).toBeInTheDocument();
  });

  it("uses roving focus and arrow keys for date movement", async () => {
    const user = userEvent.setup();
    const onDateSelect = vi.fn();
    render(
      <MonthView
        currentDate={currentDate}
        events={[]}
        onDateSelect={onDateSelect}
      />,
    );

    const day15 = screen.getByRole("gridcell", { name: /15 February 2026/i });
    day15.focus();
    await user.keyboard("{ArrowRight}{Enter}");

    const day16 = screen.getByRole("gridcell", { name: /16 February 2026/i });
    expect(day16).toHaveFocus();
    expect(onDateSelect).toHaveBeenCalledWith(expect.any(Date));
    expect(onDateSelect.mock.calls[0][0].getDate()).toBe(16);
  });

  it("uses Space for the slot owner action and keeps drill-down explicit", async () => {
    const user = userEvent.setup();
    const onSlotActivate = vi.fn();
    const onDrillDown = vi.fn();
    render(
      <MonthView
        currentDate={currentDate}
        events={[]}
        onSlotActivate={onSlotActivate}
        onDrillDown={onDrillDown}
      />,
    );

    const cell = screen.getByRole("gridcell", { name: /15 February 2026/i });
    cell.focus();
    await user.keyboard(" ");
    expect(onSlotActivate).toHaveBeenCalledTimes(1);

    await user.click(
      screen.getByRole("button", { name: /Open Sunday, 15 February/i }),
    );
    expect(onDrillDown).toHaveBeenCalledTimes(1);
  });

  it("requests controlled month navigation when PageDown moves focus out of the month", async () => {
    const user = userEvent.setup();
    const onNavigateDate = vi.fn();
    render(
      <MonthView
        currentDate={currentDate}
        events={[]}
        onNavigateDate={onNavigateDate}
      />,
    );
    const cell = screen.getByRole("gridcell", { name: /15 February 2026/i });
    cell.focus();
    await user.keyboard("{PageDown}");
    expect(onNavigateDate).toHaveBeenCalledWith(expect.any(Date));
    expect(onNavigateDate.mock.calls[0][0].getMonth()).toBe(2);
  });
});

describe("MonthView RTL navigation", () => {
  it("uses visual horizontal direction while preserving Enter selection", async () => {
    const user = userEvent.setup();
    const onDateSelect = vi.fn();
    render(
      <div dir="rtl">
        <MonthView
          currentDate={currentDate}
          events={[]}
          onDateSelect={onDateSelect}
        />
      </div>,
    );
    screen.getByRole("gridcell", { name: /15 February 2026/i }).focus();
    await user.keyboard("{ArrowLeft}{Enter}");
    expect(
      screen.getByRole("gridcell", { name: /16 February 2026/i }),
    ).toHaveFocus();
    expect(onDateSelect.mock.calls[0][0].getDate()).toBe(16);
  });
});
