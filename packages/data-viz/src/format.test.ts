import { describe, expect, it } from "vitest";
import { formatChartDate, formatDataVizValue } from "./format";

describe("formatDataVizValue", () => {
  it("uses the supplied host locale", () => {
    expect(
      formatDataVizValue(
        1234.5,
        { type: "number", maximumFractionDigits: 1 },
        "en-GB",
      ),
    ).toBe("1,234.5");
    expect(
      formatDataVizValue(
        1234.5,
        { type: "number", maximumFractionDigits: 1 },
        "de-DE",
      ),
    ).toBe("1.234,5");
  });

  it("supports compact notation without exposing Intl formatter callbacks", () => {
    const compactInteger = formatDataVizValue(
      1_240_000,
      { type: "integer", notation: "compact" },
      "en-GB",
    )
      .replace(/\s/g, "")
      .toLowerCase();
    const compactCurrency = formatDataVizValue(
      1_240_000,
      {
        type: "currency",
        currency: "GBP",
        notation: "compact",
        maximumFractionDigits: 1,
      },
      "en-GB",
    )
      .replace(/\s/g, "")
      .toLowerCase();

    // ICU data can vary the casing of the compact suffix (M/m) while keeping
    // the same locale-aware meaning. Test the semantic output, not ICU casing.
    expect(compactInteger).toMatch(/^1(?:\.2)?m$/);
    expect(compactCurrency).toMatch(/^£1(?:\.2)?m$/);
  });

  it("formats percentage-point and fractional inputs explicitly", () => {
    expect(formatDataVizValue(42, { type: "percent" }, "en-GB")).toBe("42%");
    expect(
      formatDataVizValue(0.42, { type: "percent", input: "fraction" }, "en-GB"),
    ).toBe("42%");
  });

  it("formats durations with Intl unit formatting", () => {
    expect(
      formatDataVizValue(90, { type: "duration", unit: "minute" }, "en-GB"),
    ).toMatch(/1\.5\s*hr|1\.5\s*h/);
  });

  it("keeps non-finite data predictable", () => {
    expect(formatDataVizValue(Number.NaN, { type: "integer" }, "en-GB")).toBe(
      "—",
    );
  });
});

describe("formatChartDate", () => {
  it("uses predictable locale-aware display presets", () => {
    expect(
      formatChartDate("2026-02-01T12:00:00Z", "month-year", "en-GB"),
    ).toMatch(/Feb 2026/);
    expect(formatChartDate("2026-02-01T12:00:00Z", "year", "en-GB")).toBe(
      "2026",
    );
    expect(
      formatChartDate("2026-06-08T12:00:00Z", "day-month-short", "en-GB"),
    ).toBe("8 Jun");
  });

  it("keeps calendar-date strings on the requested calendar day", () => {
    expect(formatChartDate("2026-06-08", "day-month-short", "en-GB")).toBe(
      "8 Jun",
    );
  });

  it("rejects ambiguous date-time strings without an explicit timezone", () => {
    expect(formatChartDate("2026-06-08T09:30", "date-medium", "en-GB")).toBe(
      "2026-06-08T09:30",
    );
  });

  it("falls back to the source value when the date is invalid", () => {
    expect(formatChartDate("not-a-date", "date-medium", "en-GB")).toBe(
      "not-a-date",
    );
  });
});
