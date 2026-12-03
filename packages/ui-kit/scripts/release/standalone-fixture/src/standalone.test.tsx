import * as React from "react";
import {
  cleanup,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, test } from "vitest";
import { I18nProvider } from "@plugmatica/i18n";
import {
  derivePublicExtensionIdentity,
  staticExtensionIdentity,
} from "@plugmatica/semantic-contracts";
import {
  createRegistry,
  FallbackLabel,
  LocaleProbe,
  LocalActions,
  LocalForm,
  LocalTable,
  LocalMenu,
} from "./App";

afterEach(cleanup);

test("the public semantic contract derives unchanged identities without a host", () => {
  expect(
    derivePublicExtensionIdentity({
      scope: "customer.detail.form",
      semantic: staticExtensionIdentity("email"),
    }).key,
  ).toBe("customer.detail.form.email");
});
test("ordinary UI uses the English catalogue without an i18n provider", () => {
  render(<FallbackLabel />);
  expect(screen.getByTestId("fallback-label").textContent).toBe("Close");
});
test("local operations run once and errors reach the owner without Plugin SDK", async () => {
  render(<LocalActions />);
  await userEvent.click(
    screen.getByRole("button", { name: "Run local action" }),
  );
  await waitFor(() =>
    expect(screen.getByTestId("action-count").textContent).toBe("1"),
  );
  await userEvent.click(
    screen.getByRole("button", { name: "Fail local action" }),
  );
  await waitFor(() =>
    expect(screen.getByTestId("action-error").textContent).toBe(
      "Expected local failure",
    ),
  );
});
test("React Hook Form identity, owner validation and submission work from npm packages", async () => {
  render(<LocalForm />);
  expect(screen.getByTestId("rhf-context").textContent).toBe("shared");
  await userEvent.type(screen.getByLabelText("Email"), "invalid");
  await userEvent.click(screen.getByRole("button", { name: "Submit form" }));
  expect(await screen.findByText("Enter an email address")).toBeTruthy();
  const email = screen.getByLabelText("Email");
  expect(email.getAttribute("aria-invalid")).toBe("true");
  const descriptions = (email.getAttribute("aria-describedby") ?? "").split(
    /\s+/,
  );
  expect(
    descriptions.some((id) =>
      document
        .getElementById(id)
        ?.textContent?.includes("Enter an email address"),
    ),
  ).toBe(true);
  await userEvent.clear(screen.getByLabelText("Email"));
  await userEvent.type(screen.getByLabelText("Email"), "test@example.test");
  await userEvent.click(screen.getByRole("button", { name: "Submit form" }));
  await waitFor(() =>
    expect(screen.getByTestId("submitted").textContent).toBe(
      "test@example.test",
    ),
  );
});
test("the external i18n registry changes UI locale and retains catalogue fallback", async () => {
  render(
    <I18nProvider registry={createRegistry()}>
      <LocaleProbe />
    </I18nProvider>,
  );
  await userEvent.click(screen.getByRole("button", { name: "Use German" }));
  await waitFor(() =>
    expect(screen.getByTestId("greeting").textContent).toBe("Hallo"),
  );
  expect(screen.getByTestId("ui-locale").textContent).toBe("Speichern");
  expect(screen.getByTestId("catalogue-fallback").textContent).toBe(
    "English fallback",
  );
});
test("DataTable filters ordinary owner data without plugin runtime state", async () => {
  render(<LocalTable />);
  await userEvent.type(
    screen.getByPlaceholderText("Filter records..."),
    "Alpha",
  );
  expect(screen.queryByText("Beta")).toBeNull();
  expect(screen.getByText("Alpha")).toBeTruthy();
});

test("DataTable sorts and selects owner rows through accessible controls", async () => {
  const user = userEvent.setup();
  render(<LocalTable />);
  const order = () =>
    screen
      .getAllByRole("cell")
      .map((cell) => cell.textContent)
      .filter((text) => text === "Alpha" || text === "Beta");
  expect(order()).toEqual(["Beta", "Alpha"]);
  const sort = screen.getByRole("button", { name: /^Name$/ });
  sort.focus();
  await user.keyboard("{Enter}");
  await waitFor(() => expect(order()).toEqual(["Alpha", "Beta"]));
  expect(sort.closest("th")?.getAttribute("aria-sort")).toBe("ascending");
  await user.keyboard("{Enter}");
  await waitFor(() => expect(order()).toEqual(["Beta", "Alpha"]));
  expect(sort.closest("th")?.getAttribute("aria-sort")).toBe("descending");
  // LocalTable's callback rerenders the owner with fresh data/column objects.
  // Read the mounted control after each update, not a retained cell DOM node.
  const alphaRow = () => screen.getByRole("row", { name: /Alpha/ });
  const checkbox = () => within(alphaRow()).getByRole("checkbox");
  const expectSelection = (selected: boolean) =>
    waitFor(() => {
      const current = checkbox();
      expect(current.isConnected).toBe(true);
      expect(current.getAttribute("aria-checked")).toBe(String(selected));
      expect(current.hasAttribute("disabled")).toBe(false);
      expect(alphaRow().getAttribute("data-state")).toBe(
        selected ? "selected" : null,
      );
      expect(screen.getByTestId("selected-row").textContent).toBe(
        selected ? "Alpha" : "",
      );
    });
  await user.click(checkbox());
  // Callback output can change before row.toggleSelected and pending cleanup.
  await expectSelection(true);
  await user.click(checkbox());
  await expectSelection(false);
});
test("DropdownMenu skips disabled commands and restores keyboard focus", async () => {
  const user = userEvent.setup();
  render(<LocalMenu />);
  const trigger = screen.getByRole("button", { name: "Record commands" });
  trigger.focus();
  await user.keyboard("{ArrowDown}");
  await waitFor(() =>
    expect(document.activeElement).toBe(
      screen.getByRole("menuitem", { name: "View record" }),
    ),
  );
  expect(
    screen
      .getByRole("menuitem", { name: "Unavailable command" })
      .getAttribute("aria-disabled"),
  ).toBe("true");
  await user.keyboard("{ArrowDown}");
  await waitFor(() =>
    expect(document.activeElement).toBe(
      screen.getByRole("menuitem", { name: "Edit record" }),
    ),
  );
  await user.keyboard("{Enter}");
  await waitFor(() =>
    expect(screen.getByTestId("menu-command").textContent).toBe("edit"),
  );
  await waitFor(() => expect(document.activeElement).toBe(trigger));
  await user.keyboard("{ArrowDown}");
  await screen.findByRole("menu");
  await user.keyboard("{Escape}");
  await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
  expect(document.activeElement).toBe(trigger);
});
