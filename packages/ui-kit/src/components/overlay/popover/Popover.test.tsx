import * as React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { Popover, PopoverAnchor, PopoverTrigger, PopoverContent } from "./Popover";

describe("Popover Radix integration", () => {
  it("opens a portalled surface, closes with Escape and restores trigger focus", async () => {
    const user = userEvent.setup();
    render(<Popover><PopoverTrigger>Open settings</PopoverTrigger><PopoverContent><button>Save settings</button></PopoverContent></Popover>);
    const trigger = screen.getByRole("button", { name: "Open settings" });
    await user.click(trigger);
    expect(await screen.findByRole("dialog")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Save settings" })).toBeInTheDocument();
    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(trigger).toHaveFocus();
  });

  it("preserves external anchor control and close callbacks", async () => {
    const user = userEvent.setup();
    function Example() {
      const [open, setOpen] = React.useState(false);
      return <Popover open={open} onOpenChange={setOpen}>
        <PopoverAnchor asChild><button aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(!open)}>Preferences</button></PopoverAnchor>
        <PopoverContent onCloseAutoFocus={event => event.preventDefault()}><button onClick={() => setOpen(false)}>Apply</button></PopoverContent>
      </Popover>;
    }
    render(<Example />);
    await user.click(screen.getByRole("button", { name: "Preferences" }));
    expect(await screen.findByRole("dialog")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Apply" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });
});
