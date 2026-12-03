import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import * as React from "react";
import { describe, it, expect, vi } from "vitest";
import {
  Command,
  CommandDialog,
  CommandInput,
  CommandItem,
  CommandList,
} from "./Command";

describe("Command Component", () => {
  it("renders the command palette correctly using prop-driven API", () => {
    const groups = [
      {
        heading: "Suggestions",
        items: [
          { label: "Calendar" },
          { label: "Search Emoji" },
          { label: "Calculator" },
        ],
      },
    ];

    render(
      <Command placeholder="Type a command or search..." groups={groups} />,
    );

    expect(
      screen.getByPlaceholderText("Type a command or search..."),
    ).toBeInTheDocument();
    expect(screen.getByText("Calendar")).toBeInTheDocument();
    expect(screen.getByText("Search Emoji")).toBeInTheDocument();
    expect(screen.getByText("Calculator")).toBeInTheDocument();
  });

  it("uses localized UI-kit defaults for prop-driven commands", () => {
    render(<Command items={[]} />);

    expect(
      screen.getByPlaceholderText("Type a command or search…"),
    ).toBeInTheDocument();
    expect(screen.getByText("No results found.")).toBeInTheDocument();
  });
  it("names a headerless command dialog with its localized search purpose", () => {
    render(
      <CommandDialog
        open
        placeholder="Search available workflow nodes"
        groups={[{ heading: "Actions", items: [{ label: "Send email" }] }]}
      />,
    );
    expect(
      screen.getByRole("dialog", { name: "Search available workflow nodes" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("dialog").querySelector('[data-slot="dialog-header"]'),
    ).toBeNull();
  });

  it("supports fill-height lists for docked command surfaces", () => {
    const { container } = render(
      <Command>
        <CommandList fill />
      </Command>,
    );
    expect(container.querySelector(".pm-command-list")).toHaveAttribute(
      "data-fill",
      "true",
    );
  });
});

describe("Command selection interactions (requires mounted React)", () => {
  it("executes a chosen prop-driven action and blocks a disabled option", async () => {
    const user = userEvent.setup();
    const chosen = vi.fn();
    render(
      <Command
        items={[
          { id: "start", label: "Start workflow", onSelect: chosen },
          {
            id: "locked",
            label: "Locked workflow",
            disabled: true,
            onSelect: chosen,
          },
        ]}
      />,
    );
    await user.click(screen.getByText("Start workflow"));
    expect(chosen).toHaveBeenCalledWith("Start workflow");
    // Disabled commands must remain inert, regardless of cmdk implementation attributes.
    await user.click(screen.getByText("Locked workflow"));
    expect(chosen).toHaveBeenCalledTimes(1);
  });
  it("keeps the command-dialog search accessible without a visual heading", () => {
    render(
      <CommandDialog
        open
        groups={[{ heading: "Actions", items: [{ label: "Open settings" }] }]}
        accessibleTitle="Quick actions"
      />,
    );
    expect(
      screen.getByRole("dialog", { name: "Quick actions" }),
    ).toBeInTheDocument();
  });
});

describe("Lightweight Command options", () => {
  it("preserves option semantics and keyboard activation without Button markup", async () => {
    const user = userEvent.setup();
    const chosen = vi.fn();
    render(
      <Command
        items={[
          { label: "Locked", disabled: true, onSelect: chosen },
          {
            label: "Open workflow",
            icon: <span>+</span>,
            shortcut: "Ctrl+O",
            onSelect: chosen,
          },
        ]}
      />,
    );
    const option = screen.getByRole("option", { name: /Open workflow/ });
    expect(option.tagName).toBe("DIV");
    expect(option).not.toHaveClass("pm-btn");
    expect(option.querySelector("button")).toBeNull();
    expect(screen.getByRole("option", { name: "Locked" })).toHaveAttribute(
      "aria-disabled",
      "true",
    );
    await user.click(screen.getByRole("combobox"));
    await waitFor(() =>
      expect(option).toHaveAttribute("aria-selected", "true"),
    );
    await user.keyboard("{Enter}");
    expect(chosen).toHaveBeenCalledWith("Open workflow");
  });

  it("supports the existing asChild flag without creating nested actions", () => {
    render(
      <Command>
        <CommandInput />
        <CommandList>
          <CommandItem asChild value="custom" leading="+" trailing="Ctrl+K">
            Custom action
          </CommandItem>
        </CommandList>
      </Command>,
    );
    const item = screen.getByRole("option", { name: /Custom action/ });
    expect(item.tagName).toBe("DIV");
    expect(item.querySelector("button")).toBeNull();
    expect(item).toHaveTextContent("Ctrl+K");
  });
});
