import { describe, expect, it } from "vitest";
import { dateOnlyFromDate, dateOnlyToDate } from "./dateOnly";

describe("calendar-date form serialization", () => {
  it("round-trips local calendar dates, including leap day, without UTC conversion", () => {
    for (const value of [
      "2026-01-01",
      "2026-10-30",
      "2024-02-29",
      "0099-12-31",
    ]) {
      const date = dateOnlyToDate(value);
      expect(date).toBeInstanceOf(Date);
      expect(dateOnlyFromDate(date!)).toBe(value);
    }
    expect(dateOnlyFromDate(new Date(2026, 9, 30, 23, 59))).toBe("2026-10-30");
  });
  it("rejects malformed, timestamp, overflow and non-string field values", () => {
    for (const value of [
      null,
      undefined,
      "",
      "2026-02-29",
      "2026-04-31",
      "2026-13-01",
      "2026-1-1",
      "2026-10-30T00:00:00Z",
      123,
      new Date(),
    ]) {
      expect(dateOnlyToDate(value)).toBeUndefined();
    }
    expect(dateOnlyFromDate(new Date("invalid"))).toBe("");
  });
});
