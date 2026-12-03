import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ActionDemo from "./demo/basic";
import { describe, expect, it, vi } from "vitest";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuCheckboxItem,
  DropdownMenuTrigger,
} from "./DropdownMenu";

describe("DropdownMenu", () => {
  it("exposes menu semantics and skips disabled actions", async () => {
    const user = userEvent.setup();
    render(
      <DropdownMenu>
        <DropdownMenuTrigger>Actions</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem>View</DropdownMenuItem>
          <DropdownMenuItem disabled>Edit</DropdownMenuItem>
          <DropdownMenuItem destructive>Delete</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>,
    );

    await user.click(screen.getByRole("button", { name: "Actions" }));

    expect(screen.getByRole("menu")).toBeInTheDocument();
    expect(screen.getByRole("menuitem", { name: "View" })).toBeInTheDocument();
    expect(screen.getByRole("menuitem", { name: "Edit" })).toHaveAttribute(
      "data-disabled",
      "",
    );
    expect(screen.getByRole("menuitem", { name: "Delete" })).toHaveAttribute(
      "data-destructive",
      "true",
    );
  });

  it("supports keyboard opening and focus return", async () => {
    const user = userEvent.setup();
    render(
      <DropdownMenu>
        <DropdownMenuTrigger>Actions</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem>View</DropdownMenuItem>
          <DropdownMenuItem>Edit</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>,
    );

    const trigger = screen.getByRole("button", { name: "Actions" });
    trigger.focus();
    await user.keyboard("{Enter}");
    expect(screen.getByRole("menuitem", { name: "View" })).toHaveFocus();

    await user.keyboard("{Escape}");
    expect(trigger).toHaveFocus();
  });
});

describe("DropdownMenu selection and disabled-action contracts (mounted Radix)", () => {
  it("never invokes a disabled item and dispatches an enabled command", async () => {
    const user = userEvent.setup();
    const onDisabled = vi.fn();
    const onSelected = vi.fn();
    render(
      <DropdownMenu>
        <DropdownMenuTrigger>Commands</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem disabled onSelect={onDisabled}>
            Disabled command
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={onSelected}>
            Enabled command
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>,
    );
    await user.click(screen.getByRole("button", { name: "Commands" }));
    expect(
      screen.getByRole("menuitem", { name: "Disabled command" }),
    ).toHaveAttribute("data-disabled");
    await user.click(screen.getByRole("menuitem", { name: "Enabled command" }));
    expect(onDisabled).not.toHaveBeenCalled();
    expect(onSelected).toHaveBeenCalledTimes(1);
    await waitFor(() =>
      expect(screen.queryByRole("menu")).not.toBeInTheDocument(),
    );
  });

  it("exposes controlled checkbox selection semantics", async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();
    render(
      <DropdownMenu>
        <DropdownMenuTrigger>View</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuCheckboxItem
            checked={false}
            onCheckedChange={onCheckedChange}
          >
            Show archived
          </DropdownMenuCheckboxItem>
        </DropdownMenuContent>
      </DropdownMenu>,
    );
    await user.click(screen.getByRole("button", { name: "View" }));
    expect(
      screen.getByRole("menuitemcheckbox", { name: "Show archived" }),
    ).toHaveAttribute("aria-checked", "false");
    await user.click(
      screen.getByRole("menuitemcheckbox", { name: "Show archived" }),
    );
    expect(onCheckedChange).toHaveBeenCalledWith(true);
  });
});

describe("DropdownMenu action demo", () => {
  it("retains accessible action names and selection feedback with public icons", async () => {
    const user = userEvent.setup();
    render(<ActionDemo />);
    const trigger = screen.getByRole("button", { name: "Customer actions" });
    await user.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("menu")).toBeInTheDocument();
    await user.click(await screen.findByRole("menuitem", { name: "View" }));
    await waitFor(() =>
      expect(screen.queryByRole("menu")).not.toBeInTheDocument(),
    );
    expect(screen.getByRole("status")).toHaveTextContent(
      "View selected (demo only)",
    );
  });
});
