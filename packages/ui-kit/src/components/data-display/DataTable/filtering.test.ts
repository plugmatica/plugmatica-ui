import { expect, it } from "vitest";
import {
  advancedFilterFn,
  facetedFilterFn,
  getDataTableFilterRowText,
  updateDataTableFilterRowValue,
} from "./filtering";

const row = (value: unknown) => ({ getValue: () => value }) as any;

it("shows a structured advanced value and retains its operator while editing", () => {
  const before = { operator: "startsWith", value: "jo" };
  expect(getDataTableFilterRowText(before)).toBe("jo");
  expect(updateDataTableFilterRowValue(before, "jan")).toEqual({
    operator: "startsWith",
    value: "jan",
  });
  expect(updateDataTableFilterRowValue(before, "  ")).toBeUndefined();
  expect(getDataTableFilterRowText(["active", "pending"])).toBe("");
});

it("numeric advanced filters ignore missing data and invalid operands", () => {
  expect(
    advancedFilterFn(row(null), "score", { operator: "lt", value: "1" }),
  ).toBe(false);
  expect(
    advancedFilterFn(row("12"), "score", { operator: "gt", value: "10" }),
  ).toBe(true);
  expect(
    advancedFilterFn(row("12"), "score", {
      operator: "gt",
      value: "not-a-number",
    }),
  ).toBe(false);
  expect(facetedFilterFn(row("active"), "status", ["active"])).toBe(true);
});
