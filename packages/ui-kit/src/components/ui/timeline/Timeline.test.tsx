import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import * as React from "react";
import { describe, expect, it, vi } from "vitest";
import { Timeline, type TimelineEvent } from "./Timeline";

describe("Timeline Component", () => {
  const mockEvents: TimelineEvent[] = [
    {
      id: 1,
      title: "Event 1",
      description: "Description 1",
      timestamp: "2024-01-01",
    },
    {
      id: 2,
      title: "Event 2",
      description: "Description 2",
      timestamp: "2024-01-02",
      isExpandable: true,
    },
  ];

  it("renders all events correctly", () => {
    render(<Timeline events={mockEvents} relativeTime={false} />);
    expect(screen.getByText("Event 1")).toBeInTheDocument();
    expect(screen.getByText("Description 2")).toBeInTheDocument();
    expect(screen.getByText("Jan 1, 2024 00:00")).toBeInTheDocument();
  });

  it("uses an explicit keyboard-reachable details action instead of a clickable row", async () => {
    const user = userEvent.setup();
    const handleClick = vi.fn();
    const event = {
      ...mockEvents[0],
      onClick: handleClick,
      actionLabel: "Open event",
    };
    const { container } = render(<Timeline events={[event]} />);

    const item = container.querySelector(".pm-timeline-item");
    expect(item).not.toHaveAttribute("role", "button");
    await user.click(screen.getByRole("button", { name: "Open event" }));
    expect(handleClick).toHaveBeenCalledWith(event);
  });

  it("expansion exposes aria-controls and removes collapsed content from interaction", async () => {
    const user = userEvent.setup();
    render(
      <Timeline
        events={[
          {
            id: 1,
            title: "Expandable",
            content: <button>Nested action</button>,
            isExpandable: true,
          },
        ]}
      />,
    );

    const expand = screen.getByRole("button", {
      name: "Expand timeline event",
    });
    const contentId = expand.getAttribute("aria-controls");
    expect(contentId).toBeTruthy();
    expect(
      screen.getByText("Nested action").closest("[hidden]"),
    ).toBeInTheDocument();

    await user.click(expand);
    expect(
      screen.getByRole("button", { name: "Collapse timeline event" }),
    ).toHaveAttribute("aria-expanded", "true");
    expect(document.getElementById(contentId!)).not.toHaveAttribute("hidden");
  });

  it("keeps every horizontal alternating event visible", () => {
    render(
      <Timeline
        orientation="horizontal"
        layout="alternate"
        events={mockEvents}
      />,
    );
    expect(screen.getByText("Event 1")).toBeVisible();
    expect(screen.getByText("Event 2")).toBeVisible();
    expect(
      screen.getByText("Event 1").closest(".pm-timeline-left"),
    ).not.toBeNull();
    expect(
      screen.getByText("Event 2").closest(".pm-timeline-right"),
    ).not.toBeNull();
  });

  it("uses unique expanded-content IDs across timeline instances", () => {
    const event = {
      id: "shared",
      title: "Details",
      content: "Expanded notes",
      isExpandable: true,
    };
    const { container } = render(
      <>
        <Timeline events={[event]} />
        <Timeline events={[event]} />
      </>,
    );
    const controls = Array.from(
      container.querySelectorAll<HTMLButtonElement>("button[aria-controls]"),
    );
    expect(controls).toHaveLength(2);
    const ids = controls.map((button) => button.getAttribute("aria-controls"));
    expect(new Set(ids).size).toBe(2);
    for (const id of ids)
      expect(document.getElementById(id!)).toBeInTheDocument();
  });

  it("does not throw for an invalid Date timestamp", () => {
    render(
      <Timeline
        events={[{ id: 1, title: "Imported event", timestamp: new Date(NaN) }]}
      />,
    );
    expect(screen.getByText("Imported event")).toBeInTheDocument();
  });

  it("keeps grouped and virtualized rendering contracts", () => {
    const { rerender, container } = render(
      <Timeline
        events={[{ id: 1, title: "E1", group: "Today" }]}
        groupBy="group"
      />,
    );
    expect(screen.getByText("Today")).toBeInTheDocument();
    rerender(<Timeline events={mockEvents} virtualized />);
    expect(container.firstChild).toHaveAttribute("data-virtualized", "true");
  });
});

it("alternates grouped horizontal events and preserves expansion", async () => {
  const user = userEvent.setup();
  const events = [
    {
      id: "1",
      group: "A",
      title: "First",
      content: <button>Nested action</button>,
      isExpandable: true,
    },
    { id: "2", group: "A", title: "Second" },
    { id: "3", group: "B", title: "Third" },
  ];
  render(
    <Timeline
      events={events}
      orientation="horizontal"
      layout="alternate"
      groupBy="group"
    />,
  );
  expect(screen.getByText("Third").closest(".pm-timeline-left")).not.toBeNull();
  await user.click(
    screen.getByRole("button", { name: "Expand timeline event" }),
  );
  expect(screen.getByRole("button", { name: "Nested action" })).toBeVisible();
});
