import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import BasicDemo from "./demo/basic";
import ControlledSearchDemo from "./demo/controlled-search";
import GroupedDemo from "./demo/grouped";
import SearchableDemo from "./demo/searchable";
import SizesDemo from "./demo/sizes";
import PlaceholderDemo from "./demo/with-placeholder";

afterEach(() => vi.useRealTimers());

describe("Select documented demos — mounted behaviour", () => {
  it("basic submits the registered form value and displays feedback", async () => {
    render(<BasicDemo />);
    fireEvent.click(screen.getByRole("button", { name: "Save locally" }));
    await waitFor(() =>
      expect(screen.getByRole("status")).toHaveTextContent(
        "Form submitted: Follow system",
      ),
    );
    fireEvent.click(screen.getByRole("combobox", { name: "Theme preference" }));
    fireEvent.click(await screen.findByRole("option", { name: "Dark" }));
    await waitFor(() =>
      expect(
        screen.getByRole("combobox", { name: "Theme preference" }),
      ).toHaveTextContent("Dark"),
    );
    fireEvent.click(screen.getByRole("button", { name: "Save locally" }));
    await waitFor(() =>
      expect(screen.getByRole("status")).toHaveTextContent(
        "Form submitted: Dark",
      ),
    );
  });

  it("sizes preserve sm/md/lg data sizes with selection feedback", () => {
    const { container } = render(<SizesDemo />);
    expect(
      Array.from(
        container.querySelectorAll('[data-slot="select-trigger"]'),
      ).map((node) => node.getAttribute("data-size")),
    ).toEqual(["sm", "md", "lg"]);
    expect(screen.getAllByRole("status")).toHaveLength(3);
  });

  it("grouped compound Select switches to another category with status feedback", async () => {
    render(<GroupedDemo />);
    fireEvent.click(screen.getByRole("combobox"));
    fireEvent.click(
      await screen.findByRole("option", { name: "Pause temporarily" }),
    );
    expect(screen.getByRole("status")).toHaveTextContent(
      "Pause notifications temporarily",
    );
  });

  it("placeholder validation reports and clears its error without a selection", () => {
    render(<PlaceholderDemo />);
    fireEvent.click(screen.getByRole("button", { name: "Validate selection" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Choose a fruit");
    expect(screen.getByRole("combobox")).toHaveAttribute(
      "aria-invalid",
      "true",
    );
    fireEvent.click(
      screen.getByRole("button", { name: "Reset to placeholder" }),
    );
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(screen.getByRole("combobox")).not.toHaveAttribute(
      "aria-invalid",
      "true",
    );
    expect(screen.getByRole("status")).toHaveTextContent("No selection yet");
  });

  it("local search finds rich labels by textValue and clears the selection", () => {
    render(<SearchableDemo />);
    fireEvent.click(screen.getByRole("combobox"));
    fireEvent.change(screen.getByPlaceholderText("Filter customers by name"), {
      target: { value: "harbour" },
    });
    fireEvent.click(screen.getByText("Harbour Foods"));
    expect(screen.getByRole("status")).toHaveTextContent(
      "Selected: Harbour Foods",
    );
    fireEvent.click(screen.getByRole("button", { name: "Clear selection" }));
    expect(screen.getByRole("status")).toHaveTextContent(
      "No customer selected",
    );
  });

  it("simulated remote search gates query length and exposes a paged result action", async () => {
    vi.useFakeTimers();
    render(<ControlledSearchDemo />);
    fireEvent.click(screen.getByRole("combobox"));
    const search = screen.getByPlaceholderText("Enter at least 2 characters");
    fireEvent.change(search, { target: { value: "c" } });
    expect(
      screen.getByText("Type at least 2 characters to search."),
    ).toBeInTheDocument();
    fireEvent.change(search, { target: { value: "co" } });
    expect(screen.getByRole("status")).toHaveTextContent("Loading sample data");
    await act(async () => {
      vi.advanceTimersByTime(251);
    });
    expect(
      screen.getByRole("button", { name: "Show next page" }),
    ).toBeEnabled();
    fireEvent.click(screen.getByRole("button", { name: "Show next page" }));
    expect(
      screen.getByRole("button", { name: "Show next page" }),
    ).toBeDisabled();
    await act(async () => {
      vi.advanceTimersByTime(201);
    });
    expect(screen.getByRole("status")).toHaveTextContent("Showing");
  });
});
