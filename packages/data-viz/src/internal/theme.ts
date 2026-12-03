const FALLBACK = [
  "221 83% 53%",
  "160 84% 39%",
  "38 92% 50%",
  "262 83% 58%",
  "190 90% 40%",
  "346 77% 50%",
  "84 81% 44%",
  "24 95% 53%",
];

const CSS_VAR = /^var\(\s*(--[\w-]+)(?:\s*,\s*(.+))?\s*\)$/;
const HSL_CHANNELS =
  /^(-?\d+(?:\.\d+)?)\s+(\d+(?:\.\d+)?)%\s+(\d+(?:\.\d+)?)%(?:\s*\/\s*(\d+(?:\.\d+)?%?))?$/;

const RGB =
  /^rgba?\(\s*(\d+(?:\.\d+)?)\s*,\s*(\d+(?:\.\d+)?)\s*,\s*(\d+(?:\.\d+)?)(?:\s*,\s*(\d+(?:\.\d+)?%?))?\s*\)$/i;
const HEX = /^#([0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/i;

function concreteRgb(value: string): [number, number, number] | undefined {
  const rgb = RGB.exec(value.trim());
  if (rgb) {
    return [
      clamp(Number.parseFloat(rgb[1]!), 0, 255),
      clamp(Number.parseFloat(rgb[2]!), 0, 255),
      clamp(Number.parseFloat(rgb[3]!), 0, 255),
    ];
  }

  const hex = HEX.exec(value.trim());
  if (!hex) return undefined;
  const raw = hex[1]!;
  const colour =
    raw.length === 4
      ? raw.slice(0, 3)
      : raw.length === 8
        ? raw.slice(0, 6)
        : raw;
  const normalized =
    colour.length === 3
      ? colour
          .split("")
          .map((character) => `${character}${character}`)
          .join("")
      : colour;
  return [
    Number.parseInt(normalized.slice(0, 2), 16),
    Number.parseInt(normalized.slice(2, 4), 16),
    Number.parseInt(normalized.slice(4, 6), 16),
  ];
}

function isDarkColour(value: string): boolean {
  const rgb = concreteRgb(value);
  if (!rgb) return false;
  const [red, green, blue] = rgb;
  const luminance = (0.2126 * red + 0.7152 * green + 0.0722 * blue) / 255;
  return luminance < 0.5;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function alphaValue(value: string | undefined): number {
  if (!value) return 1;
  if (value.endsWith("%")) return clamp(Number.parseFloat(value) / 100, 0, 1);
  return clamp(Number.parseFloat(value), 0, 1);
}

/**
 * ECharts/zrender performs its own colour parsing when it creates emphasis
 * states. zrender currently expects comma-separated functional colours, while
 * Plugmatica design tokens intentionally store modern CSS HSL channels such as
 * `221 83% 53%`. Browsers can paint `hsl(221 83% 53%)`, but passing that value
 * through to ECharts makes its hover colour derivation fail.
 *
 * Convert the token channels to a concrete, parser-safe rgb/rgba value at the
 * platform boundary. ECharts never receives CSS variables or CSS Color 4 HSL
 * syntax, so normal and hover states use the exact same resolved colour model.
 */
function hslChannelsToRgb(value: string): string | undefined {
  const match = HSL_CHANNELS.exec(value.trim());
  if (!match) return undefined;

  const hue = ((Number.parseFloat(match[1]!) % 360) + 360) % 360;
  const saturation = clamp(Number.parseFloat(match[2]!) / 100, 0, 1);
  const lightness = clamp(Number.parseFloat(match[3]!) / 100, 0, 1);
  const alpha = alphaValue(match[4]);

  const chroma = (1 - Math.abs(2 * lightness - 1)) * saturation;
  const section = hue / 60;
  const x = chroma * (1 - Math.abs((section % 2) - 1));

  let r = 0;
  let g = 0;
  let b = 0;
  if (section < 1) [r, g] = [chroma, x];
  else if (section < 2) [r, g] = [x, chroma];
  else if (section < 3) [g, b] = [chroma, x];
  else if (section < 4) [g, b] = [x, chroma];
  else if (section < 5) [r, b] = [x, chroma];
  else [r, b] = [chroma, x];

  const offset = lightness - chroma / 2;
  const red = Math.round((r + offset) * 255);
  const green = Math.round((g + offset) * 255);
  const blue = Math.round((b + offset) * 255);

  return alpha < 1
    ? `rgba(${red}, ${green}, ${blue}, ${alpha})`
    : `rgb(${red}, ${green}, ${blue})`;
}

function resolveCssValue(
  styles: CSSStyleDeclaration,
  value: string,
  seen: Set<string>,
): string {
  const trimmed = value.trim();
  const variable = CSS_VAR.exec(trimmed);
  if (!variable) return trimmed;

  const name = variable[1]!;
  if (seen.has(name)) return variable[2]?.trim() ?? "";
  seen.add(name);

  const resolved =
    styles.getPropertyValue(name).trim() || variable[2]?.trim() || "";
  return resolveCssValue(styles, resolved, seen);
}

function safeRendererColor(value: string): string | undefined {
  // Tokens are normally HSL channels; colour functions may also be provided
  // by the host, but ECharts requires parser-safe RGB rather than CSS Color 4.
  const functionalHsl = /^hsla?\(\s*(.*?)\s*\)$/i.exec(value);
  const hsl = hslChannelsToRgb(functionalHsl?.[1] ?? value);
  if (hsl) return hsl;
  const rgb = concreteRgb(value);
  if (!rgb) return value === "transparent" ? "rgba(0, 0, 0, 0)" : undefined;
  const alphaHex = HEX.exec(value.trim())?.[1];
  const alpha =
    alphaHex?.length === 4
      ? Number.parseInt(alphaHex[3] + alphaHex[3], 16) / 255
      : alphaHex?.length === 8
        ? Number.parseInt(alphaHex.slice(6, 8), 16) / 255
        : RGB.exec(value.trim())?.[4];
  if (alpha === undefined) return `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})`;
  const opacity = typeof alpha === "string" ? alphaValue(alpha) : alpha;
  if (!Number.isFinite(opacity)) return undefined;
  return `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${Math.round(opacity * 1000) / 1000})`;
}

function echartsColor(
  styles: CSSStyleDeclaration,
  name: string,
  fallback: string,
): string {
  const token = styles.getPropertyValue(name).trim() || fallback;
  const resolved = resolveCssValue(styles, token, new Set([name]));
  // Never feed an unresolved var()/unsupported colour directly to zrender.
  return (
    safeRendererColor(resolved) ?? safeRendererColor(fallback) ?? "rgb(0, 0, 0)"
  );
}

/** Resolved pixel font metrics for ECharts (which cannot read CSS var() values). */
function fontPixelSize(
  styles: CSSStyleDeclaration,
  token: string,
  fallback: number,
  rootFontSize: number,
): number {
  // A theme may alias chart metrics to an existing semantic text token.
  // Custom properties are not resolved by getComputedStyle on their own.
  const raw = resolveCssValue(
    styles,
    styles.getPropertyValue(token),
    new Set([token]),
  );
  const match = /^(\d+(?:\.\d+)?)(px|rem)$/.exec(raw);
  if (!match) return fallback;
  const amount = Number(match[1]);
  const pixels = match[2] === "rem" ? amount * rootFontSize : amount;
  return Number.isFinite(pixels) && pixels >= 10 && pixels <= 24
    ? pixels
    : fallback;
}

export function chartTheme(element: HTMLElement) {
  const styles = getComputedStyle(element);
  const background = echartsColor(styles, "--pm-background", "0 0% 100%");
  // rem is relative to the document root, not the chart element's font-size.
  const rootFontSize =
    Number.parseFloat(
      getComputedStyle(element.ownerDocument.documentElement).fontSize,
    ) || 16;
  return {
    fontFamily:
      styles.fontFamily ||
      "Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif",
    fontSizeAxis: fontPixelSize(
      styles,
      "--pm-data-viz-axis-font-size",
      11,
      rootFontSize,
    ),
    fontSizeLegend: fontPixelSize(
      styles,
      "--pm-data-viz-legend-font-size",
      11,
      rootFontSize,
    ),
    fontSizeTooltip: fontPixelSize(
      styles,
      "--pm-data-viz-tooltip-font-size",
      12,
      rootFontSize,
    ),
    fontSizeLabel: fontPixelSize(
      styles,
      "--pm-data-viz-label-font-size",
      11,
      rootFontSize,
    ),
    foreground: echartsColor(styles, "--pm-foreground", "222 47% 11%"),
    muted: echartsColor(styles, "--pm-muted-foreground", "215 16% 47%"),
    border: echartsColor(styles, "--pm-border", "214 32% 91%"),
    background,
    isDark: isDarkColour(background),
    primary: echartsColor(styles, "--pm-primary", "221 83% 53%"),
    success: echartsColor(styles, "--pm-success", "160 84% 39%"),
    warning: echartsColor(styles, "--pm-warning", "38 92% 50%"),
    danger: echartsColor(styles, "--pm-danger", "0 72% 51%"),
    palette: FALLBACK.map((fallback, index) =>
      echartsColor(styles, `--pm-chart-${index + 1}`, fallback),
    ),
  };
}
