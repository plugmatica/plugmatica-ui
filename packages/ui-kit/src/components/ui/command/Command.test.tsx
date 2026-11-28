import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import * as React from "react";
import { describe, it, expect, vi } from "vitest";
import { Command, CommandDialog, CommandList } from "./Command";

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
    expect(screen.getByRole("dialog", { name: "Search available workflow nodes" })).toBeInTheDocument();
    expect(screen.getByRole("dialog").querySelector('[data-slot="dialog-header"]')).toBeNull();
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
    const user=userEvent.setup();const chosen=vi.fn();
    render(<Command items={[
      {id:"start",label:"Start workflow",onSelect:chosen},
      {id:"locked",label:"Locked workflow",disabled:true,onSelect:chosen},
    ]} />);
    await user.click(screen.getByText("Start workflow"));
    expect(chosen).toHaveBeenCalledWith("Start workflow");
    // Disabled commands must remain inert, regardless of cmdk implementation attributes.
    await user.click(screen.getByText("Locked workflow"));
    expect(chosen).toHaveBeenCalledTimes(1);
  });
  it("keeps the command-dialog search accessible without a visual heading", () => {
    render(<CommandDialog open groups={[{heading:"Actions",items:[{label:"Open settings"}]}]} accessibleTitle="Quick actions" />);
    expect(screen.getByRole("dialog",{name:"Quick actions"})).toBeInTheDocument();
  });
});
