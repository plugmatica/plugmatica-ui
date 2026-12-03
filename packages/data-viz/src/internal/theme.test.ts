import { describe, expect, it } from "vitest";
import { chartTheme } from "./theme";

function themedElement(tokens: Record<string, string>) {
  const element = document.createElement("div");
  for (const [name, value] of Object.entries(tokens)) {
    element.style.setProperty(name, value);
  }
  document.body.append(element);
  return element;
}

describe("chartTheme", () => {
  it("converts Plugmatica HSL channel tokens into ECharts-safe RGB colours", () => {
    const theme = chartTheme(
      themedElement({
        "--pm-foreground": "222 47% 11%",
        "--pm-muted-foreground": "215 16% 47%",
        "--pm-border": "214 32% 91%",
        "--pm-background": "0 0% 100%",
        "--pm-chart-1": "221 83% 53%",
        "--pm-chart-2": "160 84% 39%",
      }),
    );

    expect(theme.foreground).toBe("rgb(15, 23, 41)");
    expect(theme.border).toBe("rgb(225, 231, 239)");
    expect(theme.palette[0]).toBe("rgb(36, 99, 235)");
    expect(theme.palette[1]).toBe("rgb(16, 183, 127)");
    expect(theme.isDark).toBe(false);
    expect(theme.palette.every((color) => !color.includes("hsl("))).toBe(true);
  });

  it("reads chart typography from CSS tokens and bounds unsafe values", () => {
    const theme = chartTheme(
      themedElement({
        "--pm-data-viz-axis-font-size": "12px",
        "--pm-data-viz-legend-font-size": "0.75rem",
        "--pm-data-viz-tooltip-font-size": "14px",
        "--pm-data-viz-label-font-size": "6px", // too small for accessibility
      }),
    );

    expect(theme.fontSizeAxis).toBe(12);
    expect(theme.fontSizeLegend).toBe(12);
    expect(theme.fontSizeTooltip).toBe(14);
    expect(theme.fontSizeLabel).toBe(11);
  });

  it("resolves rem typography against the root rather than the chart element", () => {
    const previous = document.documentElement.style.fontSize;
    document.documentElement.style.fontSize = "20px";
    try {
      const element = themedElement({
        "--pm-data-viz-axis-font-size": "0.75rem",
      });
      element.style.fontSize = "13px";
      expect(chartTheme(element).fontSizeAxis).toBe(15);
    } finally {
      document.documentElement.style.fontSize = previous;
    }
  });

  it("follows chart typography aliases, including nested semantic references", () => {
    const theme = chartTheme(
      themedElement({
        "--pm-data-viz-axis-font-size": "var(--pm-demo-axis)",
        "--pm-demo-axis": "var(--pm-text-sm)",
        "--pm-text-sm": "0.875rem",
        "--pm-data-viz-tooltip-font-size": "var(--pm-unset, 13px)",
        "--pm-data-viz-label-font-size": "var(--pm-cycle)",
        "--pm-cycle": "var(--pm-data-viz-label-font-size)",
      }),
    );
    expect(theme.fontSizeAxis).toBe(14);
    expect(theme.fontSizeTooltip).toBe(13);
    expect(theme.fontSizeLabel).toBe(11); // cyclic aliases use safe default
  });

  it("retains alpha from concrete RGBA/hex and rejects unresolved renderer colours", () => {
    const theme = chartTheme(
      themedElement({
        "--pm-chart-1": "rgba(20, 40, 60, 0.5)",
        "--pm-chart-2": "#33669980",
        "--pm-chart-3": "hsl(221 83% 53%)",
        "--pm-chart-4": "var(--pm-missing)",
      }),
    );
    expect(theme.palette[0]).toBe("rgba(20, 40, 60, 0.5)");
    expect(theme.palette[1]).toBe("rgba(51, 102, 153, 0.502)");
    expect(theme.palette[2]).toBe("rgb(36, 99, 235)");
    expect(theme.palette[3]).toMatch(/^rgb\(/);
    expect(theme.palette.every((colour) => !colour.includes("var("))).toBe(
      true,
    );
  });

  it("detects dark surfaces so renderer contrast can adapt without plugin input", () => {
    const theme = chartTheme(
      themedElement({
        "--pm-background": "222 47% 7%",
        "--pm-border": "217 33% 18%",
      }),
    );

    expect(theme.background).toBe("rgb(9, 14, 26)");
    expect(theme.isDark).toBe(true);
  });

  it("resolves nested Plugmatica colour variables before handing them to ECharts", () => {
    const theme = chartTheme(
      themedElement({
        "--pm-success": "142 71% 45%",
        "--pm-chart-1": "var(--pm-success)",
      }),
    );

    expect(theme.palette[0]).toBe("rgb(33, 196, 93)");
  });

  it("keeps already concrete parser-safe colours unchanged", () => {
    const theme = chartTheme(
      themedElement({
        "--pm-chart-1": "#336699",
        "--pm-foreground": "rgb(10, 20, 30)",
      }),
    );

    expect(theme.palette[0]).toBe("rgb(51, 102, 153)");
    expect(theme.foreground).toBe("rgb(10, 20, 30)");
  });
});
