import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import * as React from "react";
import { describe, it, expect, vi } from "vitest";
import { CalendarHeader } from "./CalendarHeader";

describe("CalendarHeader", () => {
  it("renders navigation buttons and title", () => {
    render(
      <CalendarHeader
        currentDate={new Date(2026, 1, 15)}
        view="month"
        onNavigate={() => {}}
        onViewChange={() => {}}
      />,
    );

    expect(screen.getByText("Today")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /previous/i }),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /next/i })).toBeInTheDocument();
    expect(screen.getByText("February 2026")).toBeInTheDocument();
  });

  it("calls onNavigate when navigation buttons are clicked", async () => {
    const handleNavigate = vi.fn();
    const user = userEvent.setup();

    render(
      <CalendarHeader
        currentDate={new Date(2026, 1, 15)}
        view="month"
        onNavigate={handleNavigate}
        onViewChange={() => {}}
      />,
    );

    await user.click(screen.getByRole("button", { name: /previous/i }));
    expect(handleNavigate).toHaveBeenCalledWith("prev");

    await user.click(screen.getByRole("button", { name: /next/i }));
    expect(handleNavigate).toHaveBeenCalledWith("next");

    await user.click(screen.getByText("Today"));
    expect(handleNavigate).toHaveBeenCalledWith("today");
  });

  it("calls onViewChange when view switcher is used", async () => {
    const handleViewChange = vi.fn();
    const user = userEvent.setup();

    render(
      <CalendarHeader
        currentDate={new Date(2026, 1, 15)}
        view="month"
        onNavigate={() => {}}
        onViewChange={handleViewChange}
      />,
    );

    // Assuming there's a select or a group of buttons. Let's look for a button named 'Week'.
    const weekButton = screen.getByRole("button", { name: /week/i });
    await user.click(weekButton);
    expect(handleViewChange).toHaveBeenCalledWith("week");
  });
});
