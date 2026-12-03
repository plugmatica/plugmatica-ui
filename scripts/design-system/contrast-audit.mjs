#!/usr/bin/env node
/** Independent source-only WCAG contrast audit for the published JSON contract. */
import { createRequire } from "node:module";
import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
const require = createRequire(import.meta.url);
const postcss = require("postcss");
const here = path.dirname(fileURLToPath(import.meta.url));
const tokenDir = path.resolve(
  here,
  "../../packages/ui-kit/src/foundations/tokens",
);

function themeMaps(css) {
  const root = postcss.parse(css);
  const light = new Map();
  const dark = new Map();
  root.walkRules((rule) => {
    const names = rule.selectors || [];
    const darkRule = names.includes('[data-theme="dark"]');
    const lightRule =
      names.includes(":root") || names.includes('[data-theme="light"]');
    rule.walkDecls((decl) => {
      if (!decl.prop.startsWith("--pm-")) return;
      if (darkRule) dark.set(decl.prop, decl.value.trim());
      else if (lightRule) light.set(decl.prop, decl.value.trim());
    });
  });
  return { light, dark: new Map([...light, ...dark]) };
}
function resolvedChannels(token, definitions, seen = new Set()) {
  if (seen.has(token)) throw new Error(`token alias cycle at ${token}`);
  const source = definitions.get(token);
  if (!source) throw new Error(`undefined contrast token ${token}`);
  const alias = source.match(/^var\(\s*(--pm-[a-z0-9_-]+)\s*\)$/i);
  if (alias)
    return resolvedChannels(alias[1], definitions, new Set([...seen, token]));
  const m = source.match(
    /^(-?\d+(?:\.\d+)?)\s+(\d+(?:\.\d+)?)%\s+(\d+(?:\.\d+)?)%$/,
  );
  if (!m)
    throw new Error(
      `${token} must resolve to opaque HSL channels (received ${source})`,
    );
  const h = ((Number(m[1]) % 360) + 360) % 360;
  const s = Number(m[2]) / 100;
  const l = Number(m[3]) / 100;
  if (s < 0 || s > 1 || l < 0 || l > 1)
    throw new Error(`${token} out-of-range HSL saturation/lightness`);
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const shift = l - c / 2;
  const rgb =
    h < 60
      ? [c, x, 0]
      : h < 120
        ? [x, c, 0]
        : h < 180
          ? [0, c, x]
          : h < 240
            ? [0, x, c]
            : h < 300
              ? [x, 0, c]
              : [c, 0, x];
  return rgb.map((channel) => channel + shift);
}
function luminance(channels) {
  const [r, g, b] = channels.map((v) =>
    v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4,
  );
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function ratio(a, b, values) {
  const first = luminance(resolvedChannels(a, values));
  const second = luminance(resolvedChannels(b, values));
  return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);
}
export function inspectContrast(css, contract) {
  const threshold = contract.normalTextMinimum;
  if (!Number.isFinite(threshold) || threshold < 4.5)
    throw new Error("normalTextMinimum must be at least WCAG AA 4.5:1");
  if (!Array.isArray(contract.groups) || contract.groups.length === 0)
    throw new Error("contrast groups[] required");
  const themes = themeMaps(css);
  const rows = [];
  const errors = [];
  for (const [theme, definitions] of Object.entries(themes)) {
    for (const group of contract.groups) {
      for (const background of group.backgrounds || []) {
        try {
          const calculated = ratio(group.foreground, background, definitions);
          const row = {
            theme,
            group: group.label,
            foreground: group.foreground,
            background,
            ratio: Number(calculated.toFixed(4)),
            pass: calculated >= threshold,
          };
          rows.push(row);
          if (!row.pass)
            errors.push(
              `${theme}: ${group.label} ${group.foreground} on ${background}: ${calculated.toFixed(2)}:1 < ${threshold}:1`,
            );
        } catch (error) {
          errors.push(`${theme}: ${group.label}: ${error.message}`);
        }
      }
    }
  }
  return {
    mode: "SOURCE_HSL_VALUES_NOT_BROWSER_OR_ACCESSIBILITY_REVIEW",
    threshold,
    checkedPairs: rows.length,
    minimumRatio: rows.length
      ? Math.min(...rows.map((row) => row.ratio))
      : null,
    rows,
    errors,
  };
}
if (path.resolve(process.argv[1] ?? "") === fileURLToPath(import.meta.url)) {
  const css = readFileSync(path.join(tokenDir, "tokens.css"), "utf8");
  const contract = JSON.parse(
    readFileSync(path.join(tokenDir, "contrast-contract.json"), "utf8"),
  );
  const result = inspectContrast(css, contract);
  const arg = process.argv[2];
  const out =
    arg === "check" || !arg ? null : arg === "--report" ? process.argv[3] : arg;
  if (arg === "--report" && !out)
    throw new Error("Expected a path after --report");
  if (out) {
    mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
    writeFileSync(path.resolve(out), JSON.stringify(result, null, 2) + "\n");
  }
  console.log(
    `Source contrast: ${result.checkedPairs} pairs, minimum ${result.minimumRatio}:1, ${result.errors.length} failure(s)`,
  );
  for (const error of result.errors) console.error("  " + error);
  if (result.errors.length) process.exitCode = 1;
}
