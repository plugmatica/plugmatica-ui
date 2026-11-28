import { describe, expect, it } from "vitest";
import { chartTimeValue } from "./time";

describe("chart time values", () => {
  it("accepts calendar dates and explicit instants", () => {
    expect(chartTimeValue("2026-06-08")).not.toBeNull();
    expect(chartTimeValue("2026-06-08T09:30:00Z")).not.toBeNull();
    expect(chartTimeValue("2026-06-08T10:30:00+01:00")).not.toBeNull();
  });

  it("rejects ambiguous date-time strings without a timezone", () => {
    expect(chartTimeValue("2026-06-08T09:30")).toBeNull();
  });

  it("rejects impossible calendar dates", () => {
    expect(chartTimeValue("2026-02-30")).toBeNull();
  });
});
