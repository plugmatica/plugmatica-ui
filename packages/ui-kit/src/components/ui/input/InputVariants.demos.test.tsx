import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import PasswordDemo from "./password/demo/basic";
import SearchDemo from "./search/demo/basic";
import ControlledSearchDemo from "./search/demo/controlled";
import NumberDemo from "./number/demo/controlled";
import OtpDemo from "./otp/demo/basic";

describe("Specialized Input documentation examples", () => {
  it("preserves the typed password when the public reveal action is used", async () => {
    const user = userEvent.setup();
    render(<PasswordDemo />);
    const input = screen.getByLabelText("New password");
    await user.type(input, "sample");
    await user.click(screen.getByRole("button", { name: "Show password" }));
    expect(input).toHaveAttribute("type", "text");
    expect(input).toHaveValue("sample");
    expect(screen.getByRole("status")).toHaveTextContent(
      "6 characters entered locally",
    );
  });

  it("filters the public List and restores it through the SearchInput clear action", async () => {
    const user = userEvent.setup();
    render(<SearchDemo />);
    const input = screen.getByRole("searchbox", { name: "Filter settings" });
    await user.type(input, "audit");
    expect(screen.getByRole("status")).toHaveTextContent("1 matching settings");
    expect(screen.getByText("Audit log")).toBeInTheDocument();
    expect(screen.queryByText("Invoices")).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /clear/i }));
    expect(input).toHaveValue("");
    expect(input).toHaveFocus();
    expect(screen.getByRole("status")).toHaveTextContent("5 matching settings");
    expect(screen.getByText("Invoices")).toBeInTheDocument();
  });

  it("updates controlled search from the public external actions without firing input change", async () => {
    const user = userEvent.setup();
    render(<ControlledSearchDemo />);
    const input = screen.getByRole("searchbox", {
      name: "Controlled audit search",
    });
    await user.click(
      screen.getByRole("button", { name: "Set “login” externally" }),
    );
    expect(input).toHaveValue("login");
    expect(screen.getByRole("status")).toHaveTextContent(
      "input change events: 0",
    );
    await user.click(screen.getByRole("button", { name: /clear/i }));
    expect(input).toHaveValue("");
    expect(screen.getByRole("status")).toHaveTextContent(
      "input change events: 1",
    );
  });

  it("keeps controlled numeric state synchronized when stepping", async () => {
    const user = userEvent.setup();
    render(<NumberDemo />);
    await user.click(screen.getByRole("button", { name: "Increase value" }));
    expect(
      screen.getByRole("textbox", { name: "Controlled quantity" }),
    ).toHaveValue("4");
    expect(screen.getByRole("status")).toHaveTextContent("Value: 4");
    await user.click(screen.getByRole("button", { name: "Decrease value" }));
    expect(screen.getByRole("status")).toHaveTextContent("Value: 3");
  });

  it("advances through repeated digits and resets through the public Button", async () => {
    const user = userEvent.setup();
    render(<OtpDemo />);
    await user.click(screen.getAllByRole("textbox")[0]);
    await user.keyboard("112345");
    expect(screen.getByRole("status")).toHaveTextContent("Six digits entered");
    expect(screen.getAllByRole("textbox")[5]).toHaveFocus();
    await user.click(screen.getByRole("button", { name: "Reset code" }));
    expect(screen.getByRole("status")).toHaveTextContent(
      "0 of 6 digits entered",
    );
    screen
      .getAllByRole("textbox")
      .forEach((input) => expect(input).toHaveValue(""));
  });
});
