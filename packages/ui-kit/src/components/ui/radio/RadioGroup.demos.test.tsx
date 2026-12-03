import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Basic from "./demo/basic";
import States from "./demo/states";
import WithDescription from "./demo/with-description";

describe("Radio documentation examples", () => {
  it("submits the registered radio group value through Form", async () => {
    render(<Basic />);
    fireEvent.click(screen.getByRole("radio", { name: "SMS" }));
    await waitFor(() =>
      expect(screen.getByRole("radio", { name: "SMS" })).toBeChecked(),
    );
    fireEvent.click(
      screen.getByRole("button", { name: "Save preference locally" }),
    );
    await waitFor(() =>
      expect(screen.getByRole("status")).toHaveTextContent(
        "Submitted channel: sms (demo only)",
      ),
    );
  });

  it("shows controlled state and blocks changes while disabled", () => {
    render(<States />);
    fireEvent.click(screen.getByRole("radio", { name: "Weekly digest" }));
    expect(screen.getByRole("status")).toHaveTextContent(
      "Current choice: weekly. Group enabled.",
    );
    fireEvent.click(screen.getByRole("button", { name: "Disable group" }));
    expect(screen.getByRole("radio", { name: "Daily digest" })).toBeDisabled();
    expect(screen.getByRole("status")).toHaveTextContent("Group disabled.");
    fireEvent.click(screen.getByRole("button", { name: "Enable group" }));
    expect(
      screen.getByRole("radio", { name: "Daily digest" }),
    ).not.toBeDisabled();
  });

  it("announces selection and merges external and visible item description ids", () => {
    render(<WithDescription />);
    const radio = screen.getByRole("radio", { name: "Only important" });
    const ids = radio.getAttribute("aria-describedby")!.split(" ");
    expect(ids).toHaveLength(2);
    expect(document.getElementById(ids[0])).toHaveTextContent(
      "Important notices",
    );
    expect(document.getElementById(ids[1])).toHaveTextContent(
      "Receive high-priority",
    );
    fireEvent.click(screen.getByRole("radio", { name: "Everything" }));
    expect(screen.getByRole("status")).toHaveTextContent("Selected level: all");
  });
});
