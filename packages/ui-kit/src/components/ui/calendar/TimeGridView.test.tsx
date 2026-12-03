import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import * as React from "react";
import { describe, expect, it, vi } from "vitest";
import { TimeGridView } from "./TimeGridView";

const currentDate = new Date(2026, 1, 15);

describe("TimeGridView", () => {
  it("renders one or seven day columns for day/week view", () => {
    const { rerender } = render(
      <TimeGridView currentDate={currentDate} view="day" events={[]} />,
    );
    expect(screen.getAllByTestId("time-grid-day-column")).toHaveLength(1);
    rerender(
      <TimeGridView currentDate={currentDate} view="week" events={[]} />,
    );
    expect(screen.getAllByTestId("time-grid-day-column")).toHaveLength(7);
  });

  it("positions overlapping events without removing button semantics", () => {
    const events = [
      {
        id: "1",
        title: "Event 1",
        start: new Date(2026, 1, 15, 10, 0),
        end: new Date(2026, 1, 15, 12, 0),
      },
      {
        id: "2",
        title: "Event 2",
        start: new Date(2026, 1, 15, 11, 0),
        end: new Date(2026, 1, 15, 13, 0),
      },
    ];
    render(
      <TimeGridView currentDate={currentDate} view="day" events={events} />,
    );
    const event1 = screen.getByRole("button", { name: "Event 1" });
    const event2 = screen.getByRole("button", { name: "Event 2" });
    expect(event1.style.width).toBe("50%");
    expect(event2.style.insetInlineStart).toBe("50%");
  });

  it("scales event geometry with hourHeight", () => {
    const event = {
      id: "scaled",
      title: "Scaled event",
      start: new Date(2026, 1, 15, 10, 0),
      end: new Date(2026, 1, 15, 11, 0),
    };
    render(
      <TimeGridView
        currentDate={currentDate}
        view="day"
        events={[event]}
        hourHeight={30}
      />,
    );

    const button = screen.getByRole("button", { name: "Scaled event" });
    expect(button.style.top).toBe("300px");
    expect(button.style.height).toBe("30px");
  });

  it("provides roving arrow-key focus and keyboard slot activation", async () => {
    const user = userEvent.setup();
    const onDateSelect = vi.fn();
    const onSlotActivate = vi.fn();
    render(
      <TimeGridView
        currentDate={currentDate}
        view="day"
        events={[]}
        onDateSelect={onDateSelect}
        onSlotActivate={onSlotActivate}
      />,
    );

    const midnight = screen.getByRole("button", {
      name: /Select Sunday, 15 February 2026 at 00:00/i,
    });
    midnight.focus();
    await user.keyboard("{ArrowDown}");
    expect(
      screen.getByRole("button", {
        name: /Select Sunday, 15 February 2026 at 01:00/i,
      }),
    ).toHaveFocus();
    await user.keyboard(" ");
    expect(onSlotActivate).toHaveBeenCalledTimes(1);
  });
  it("provides a non-drag keyboard path for moving events", async () => {
    const user = userEvent.setup();
    const onEventMove = vi.fn();
    const event = {
      id: "move",
      title: "Movable",
      start: new Date(2026, 1, 15, 10, 0),
      end: new Date(2026, 1, 15, 11, 0),
    };
    render(
      <TimeGridView
        currentDate={currentDate}
        view="day"
        events={[event]}
        onEventMove={onEventMove}
      />,
    );
    const button = screen.getByRole("button", { name: "Movable" });
    button.focus();
    await user.keyboard("{Alt>}{ArrowDown}{/Alt}");
    expect(onEventMove).toHaveBeenCalledTimes(1);
    expect(onEventMove.mock.calls[0][1].getHours()).toBe(11);
    expect(onEventMove.mock.calls[0][2].getHours()).toBe(12);
  });
});

describe("TimeGridView RTL geometry and keyboard regressions", () => {
  it("moves the focused slot toward the next visual day in RTL", async () => {
    const user = userEvent.setup();
    render(
      <div dir="rtl">
        <TimeGridView
          currentDate={currentDate}
          view="week"
          events={[]}
          onSlotActivate={() => {}}
        />
      </div>,
    );
    const sunday = screen.getByRole("button", {
      name: /Select Sunday, 15 February 2026 at 00:00/i,
    });
    sunday.focus();
    await user.keyboard("{ArrowLeft}");
    expect(
      screen.getByRole("button", {
        name: /Select Monday, 16 February 2026 at 00:00/i,
      }),
    ).toHaveFocus();
  });

  it("uses logical positioning for overlapping events and reverses horizontal Alt movement in RTL", async () => {
    const user = userEvent.setup();
    const onEventMove = vi.fn();
    const events = [
      {
        id: "a",
        title: "Start",
        start: new Date(2026, 1, 15, 10),
        end: new Date(2026, 1, 15, 12),
      },
      {
        id: "b",
        title: "Overlap",
        start: new Date(2026, 1, 15, 11),
        end: new Date(2026, 1, 15, 13),
      },
    ];
    render(
      <div dir="rtl">
        <TimeGridView
          currentDate={currentDate}
          view="week"
          events={events}
          onEventMove={onEventMove}
        />
      </div>,
    );
    const overlap = screen.getByRole("button", { name: "Overlap" });
    expect(overlap.style.insetInlineStart).toBe("50%");
    overlap.focus();
    await user.keyboard("{Alt>}{ArrowLeft}{/Alt}");
    expect(onEventMove).toHaveBeenCalledTimes(1);
    expect(onEventMove.mock.calls[0][1].getDate()).toBe(16);
  });
});
