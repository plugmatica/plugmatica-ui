import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import * as React from "react";
import { describe, expect, it, vi } from "vitest";
import { Transfer } from "./Transfer";

const dataSource = [
  { key: "1", title: "Item 1" },
  { key: "2", title: "Item 2" },
  { key: "3", title: "Disabled item", disabled: true },
];

describe("Transfer", () => {
  it("emits target keys in data-source order", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();

    render(
      <Transfer
        dataSource={dataSource}
        value={["2"]}
        onValueChange={onValueChange}
      />,
    );

    await user.click(screen.getByRole("checkbox", { name: "Item 1" }));
    await user.click(
      screen.getByRole("button", { name: "Move selected items to Target" }),
    );

    expect(onValueChange).toHaveBeenCalledWith(["1", "2"]);
  });

  it("uses one labelled checkbox interaction per item", () => {
    render(<Transfer dataSource={dataSource} />);
    expect(
      screen.getByRole("checkbox", { name: "Item 1" }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Item 1" }),
    ).not.toBeInTheDocument();
  });

  it("reflects controlled value updates", () => {
    const { rerender } = render(
      <Transfer dataSource={dataSource} value={[]} />,
    );

    const moveLeft = screen.getByRole("button", {
      name: "Move selected items to Source",
    });
    expect(moveLeft).toBeDisabled();

    rerender(<Transfer dataSource={dataSource} value={["1"]} />);
    expect(
      screen.getByRole("checkbox", { name: "Item 1" }),
    ).toBeInTheDocument();
  });

  it("blocks every activation path when disabled", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();

    render(
      <Transfer
        dataSource={dataSource}
        disabled
        onValueChange={onValueChange}
      />,
    );

    expect(screen.getByRole("checkbox", { name: "Item 1" })).toBeDisabled();
    expect(
      screen.getByRole("button", { name: "Move selected items to Target" }),
    ).toBeDisabled();

    await user.keyboard("{Tab}{Enter}");
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("preserves controlled keys that have not arrived in the current data source", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <Transfer
        dataSource={dataSource}
        value={["remote-key"]}
        onValueChange={onValueChange}
      />,
    );
    await user.click(screen.getByRole("checkbox", { name: "Item 1" }));
    await user.click(
      screen.getByRole("button", { name: "Move selected items to Target" }),
    );
    expect(onValueChange).toHaveBeenCalledWith(["1", "remote-key"]);
  });

  it("never moves a newly disabled item from a stale checked selection", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const items = [
      { key: "a", title: "Editable" },
      { key: "b", title: "Other" },
    ];
    const { rerender } = render(
      <Transfer dataSource={items} onValueChange={onValueChange} />,
    );
    await user.click(screen.getByRole("checkbox", { name: "Editable" }));
    rerender(
      <Transfer
        dataSource={[{ ...items[0], disabled: true }, items[1]]}
        onValueChange={onValueChange}
      />,
    );
    expect(screen.getByRole("checkbox", { name: "Editable" })).toBeDisabled();
    expect(
      screen.getByRole("button", { name: "Move selected items to Target" }),
    ).toBeDisabled();
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("keeps preselected disabled target items but prevents moving them", () => {
    render(<Transfer dataSource={dataSource} defaultValue={["3"]} />);
    const target = screen.getByRole("group", { name: "Target" });
    expect(target).toContainElement(
      screen.getByRole("checkbox", { name: "Disabled item" }),
    );
    expect(
      screen.getByRole("checkbox", { name: "Disabled item" }),
    ).toBeDisabled();
    expect(
      screen.getByRole("button", { name: "Move selected items to Source" }),
    ).toBeDisabled();
  });

  it("renders explicit empty states for either panel", () => {
    render(<Transfer dataSource={[]} />);
    expect(screen.getAllByText("No items")).toHaveLength(2);
  });
});
