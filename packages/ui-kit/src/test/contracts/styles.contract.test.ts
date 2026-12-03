// @vitest-environment node

import * as fs from "node:fs";
import * as path from "node:path";
import { describe, expect, it } from "vitest";
import { componentsRoot, packageRoot, read, relative, walk } from "./helpers";

const declarationPattern = /(--pm-[a-z0-9_-]+)\s*:\s*([^;]+);/gi;
const referencePattern = /var\(\s*(--pm-[a-z0-9_-]+)/gi;

function tokenReferences(source: string): Set<string> {
  return new Set(
    [...source.matchAll(referencePattern)].map((match) => match[1]),
  );
}

function cssBlock(source: string, marker: string | RegExp): string {
  const markerIndex =
    typeof marker === "string" ? source.indexOf(marker) : source.search(marker);
  expect(markerIndex, `missing CSS marker ${marker}`).toBeGreaterThanOrEqual(0);
  const open = source.indexOf("{", markerIndex);
  expect(open, `missing CSS block after ${marker}`).toBeGreaterThanOrEqual(0);
  let depth = 0;
  for (let index = open; index < source.length; index += 1) {
    if (source[index] === "{") depth += 1;
    if (source[index] === "}") {
      depth -= 1;
      if (depth === 0) return source.slice(open + 1, index);
    }
  }
  throw new Error(`unterminated CSS block after ${marker}`);
}

function declarationValues(source: string): Map<string, string> {
  return new Map(
    [...source.matchAll(declarationPattern)].map((match) => [
      match[1],
      match[2].trim(),
    ]),
  );
}

function resolveTokenValue(
  token: string,
  values: Map<string, string>,
  seen = new Set<string>(),
): string {
  if (seen.has(token))
    throw new Error(`token alias cycle while resolving ${token}`);
  const raw = values.get(token);
  if (!raw)
    throw new Error(`contrast contract references undefined token ${token}`);
  const alias = raw.match(/^var\(\s*(--pm-[a-z0-9_-]+)\s*\)$/i);
  if (!alias) return raw;
  return resolveTokenValue(alias[1], values, new Set([...seen, token]));
}

function hslChannelsToRgb(
  value: string,
  token: string,
): [number, number, number] {
  const match = value.match(
    /^(-?\d+(?:\.\d+)?)\s+([0-9]+(?:\.[0-9]+)?)%\s+([0-9]+(?:\.[0-9]+)?)%(?:\s*\/\s*([0-9]+(?:\.[0-9]+)?%?))?$/,
  );
  if (!match)
    throw new Error(`${token} resolves to non-HSL colour value '${value}'`);
  if (match[4]) {
    const alpha = match[4].endsWith("%")
      ? Number(match[4].slice(0, -1)) / 100
      : Number(match[4]);
    if (Math.abs(alpha - 1) > 1e-9) {
      throw new Error(`${token} must be opaque for critical contrast testing`);
    }
  }
  const hue = ((Number(match[1]) % 360) + 360) % 360;
  const saturation = Number(match[2]) / 100;
  const lightness = Number(match[3]) / 100;
  const chroma = (1 - Math.abs(2 * lightness - 1)) * saturation;
  const x = chroma * (1 - Math.abs(((hue / 60) % 2) - 1));
  const offset = lightness - chroma / 2;
  let rgb: [number, number, number];
  if (hue < 60) rgb = [chroma, x, 0];
  else if (hue < 120) rgb = [x, chroma, 0];
  else if (hue < 180) rgb = [0, chroma, x];
  else if (hue < 240) rgb = [0, x, chroma];
  else if (hue < 300) rgb = [x, 0, chroma];
  else rgb = [chroma, 0, x];
  return rgb.map((channel) => channel + offset) as [number, number, number];
}

function relativeLuminance(rgb: [number, number, number]): number {
  const linear = rgb.map((channel) =>
    channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4,
  );
  return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
}

function contrastRatio(
  foreground: string,
  background: string,
  values: Map<string, string>,
): number {
  const foregroundLuminance = relativeLuminance(
    hslChannelsToRgb(resolveTokenValue(foreground, values), foreground),
  );
  const backgroundLuminance = relativeLuminance(
    hslChannelsToRgb(resolveTokenValue(background, values), background),
  );
  return (
    (Math.max(foregroundLuminance, backgroundLuminance) + 0.05) /
    (Math.min(foregroundLuminance, backgroundLuminance) + 0.05)
  );
}

describe("CSS and token contracts", () => {
  it("includes button borders and padding in explicit full width without preflight", () => {
    const css = read("src/components/ui/button/Button.css");
    const rule = cssBlock(css, ".pm-btn[data-full-width] {");
    expect(rule).toMatch(/box-sizing:\s*border-box\s*;/);
    expect(rule).toMatch(/inline-size:\s*100%\s*;/);
  });
  it("centers Callout row content without SVG baseline spacing or icon offset", () => {
    const css = read("src/components/feedback/callout/Callout.css");
    expect(cssBlock(css, ".pm-callout {")).toMatch(/align-items:\s*center\s*;/);
    const icon = cssBlock(css, ".pm-callout-icon {");
    expect(icon).toMatch(/display:\s*flex\s*;/);
    expect(icon).toMatch(/align-items:\s*center\s*;/);
    expect(icon).not.toMatch(/margin-(?:top|block-start)\s*:/);
    const narrow = cssBlock(css, "@container pm-callout (max-width: 34rem)");
    expect(cssBlock(narrow, ".pm-callout-body {")).toMatch(
      /flex-basis:\s*0\s*;/,
    );
    const actions = cssBlock(narrow, ".pm-callout-actions {");
    expect(actions).toMatch(/width:\s*100%\s*;/);
    expect(actions).toMatch(/margin-inline-start:\s*0\s*;/);
    const wrapping = cssBlock(
      css,
      /:is\(\s*\.pm-callout-actions > \.pm-btn,\s*\.pm-callout-actions > \.pm-stack > \.pm-btn\s*\):not\(\[data-icon-only\]\)\s*\{/,
    );
    expect(wrapping).toMatch(/white-space:\s*normal\s*;/);
    expect(wrapping).toMatch(/height:\s*auto\s*;/);
    const compact = cssBlock(css, "@container pm-callout (max-width: 24rem)");
    expect(
      cssBlock(
        compact,
        ".pm-callout-actions > .pm-btn:not([data-icon-only]) {",
      ),
    ).toMatch(/width:\s*100%\s*;/);
    // Shared Button owns border-box sizing for direct and composed actions.
    expect(
      cssBlock(read("src/components/ui/button/Button.css"), ".pm-btn {"),
    ).toMatch(/box-sizing:\s*border-box\s*;/);
  });
  it("centers Banner content and keeps its icon beside the message at narrow widths", () => {
    const css = read("src/components/feedback/banner/Banner.css");
    expect(cssBlock(css, ".pm-banner {")).toMatch(/align-items:\s*center\s*;/);
    const icon = cssBlock(css, ".pm-banner-icon {");
    expect(icon).toMatch(/display:\s*flex\s*;/);
    expect(icon).toMatch(/align-items:\s*center\s*;/);
    expect(icon).not.toMatch(/margin-(?:top|block-start)\s*:/);
    const narrow = cssBlock(css, "@container pm-banner (max-width: 34rem)");
    expect(cssBlock(narrow, ".pm-banner-body {")).toMatch(
      /flex-basis:\s*0\s*;/,
    );
    // Banner keeps its actions on a wrapping row rather than stretching each
    // button (including the dismiss control) at a second breakpoint.
    const actions = cssBlock(narrow, ".pm-banner-actions {");
    expect(actions).toMatch(/width:\s*100%\s*;/);
    expect(actions).toMatch(/margin-inline-start:\s*0\s*;/);
    expect(cssBlock(css, ".pm-banner-actions {")).toMatch(
      /flex-wrap:\s*wrap\s*;/,
    );
    const wrapping = cssBlock(
      css,
      /:is\(\s*\.pm-banner-actions > \.pm-btn,\s*\.pm-banner-actions > \.pm-stack > \.pm-btn\s*\):not\(\[data-icon-only\]\)\s*\{/,
    );
    expect(wrapping).toMatch(/white-space:\s*normal\s*;/);
    expect(wrapping).toMatch(/height:\s*auto\s*;/);
    expect(cssBlock(css, ".pm-banner-close {")).toMatch(
      /margin-inline-start:\s*auto\s*;/,
    );
    expect(
      cssBlock(read("src/components/ui/button/Button.css"), ".pm-btn {"),
    ).toMatch(/box-sizing:\s*border-box\s*;/);
  });
  it("loads the shared Tailwind configuration and token graph from both shipping entries", () => {
    const config = read("tailwind.config.js");
    expect(config).toContain("export default");
    for (const token of [
      "--pm-border",
      "--pm-background",
      "--pm-font-sans",
      "--pm-radius-md",
    ]) {
      expect(config, `required Tailwind alias ${token}`).toContain(token);
    }
    expect(config).not.toMatch(
      /tailwindcss-animate|@tailwindcss\/container-queries|--font-geist-|--border\)|--background\)|--radius\)/,
    );
    for (const name of ["tailwind-entry.css", "components-only.entry.css"]) {
      const css = read(`src/foundations/css/${name}`);
      expect(css).toContain('@config "../../../tailwind.config.js";');
      expect(css).toContain("@source");
      expect(css).toContain("@custom-variant dark");
      expect(css).toContain('@import "./theme.aliases.css"');
      // Both published CSS paths must use the same Tailwind token defaults.
      const orderedImports = [
        '@import "../tokens/tokens.css"',
        '@import "../tokens/component-tokens.css"',
        '@import "./tailwind-theme-bridge.css"',
        '@import "./theme.aliases.css"',
        '@import "./components.index.css"',
      ];
      let previous = -1;
      for (const entry of orderedImports) {
        const current = css.indexOf(entry);
        expect(current, `${name}: missing ${entry}`).toBeGreaterThan(previous);
        previous = current;
      }
    }
  });
  it("keeps foundation token graph complete and light/dark semantics symmetric", () => {
    const tokenSource = read("src/foundations/tokens/tokens.css");
    const componentTokenSource = read(
      "src/foundations/tokens/component-tokens.css",
    );
    const light = cssBlock(tokenSource, "/* Light */");
    const dark = cssBlock(tokenSource, "/* Dark */");
    const lightTokens = new Set(
      [...light.matchAll(declarationPattern)].map((match) => match[1]),
    );
    const darkTokens = new Set(
      [...dark.matchAll(declarationPattern)].map((match) => match[1]),
    );

    expect(
      [...lightTokens].filter((token) => !darkTokens.has(token)).sort(),
    ).toEqual([]);
    expect(
      [...darkTokens].filter((token) => !lightTokens.has(token)).sort(),
    ).toEqual([]);

    for (const token of [
      "--pm-background",
      "--pm-background-elevated",
      "--pm-card",
      "--pm-popover",
      "--pm-muted",
      "--pm-surface",
      "--pm-foreground",
      "--pm-muted-foreground",
      "--pm-border",
      "--pm-input",
      "--pm-ring",
      "--pm-primary",
      "--pm-primary-foreground",
      "--pm-secondary",
      "--pm-secondary-foreground",
      "--pm-accent",
      "--pm-accent-foreground",
      "--pm-destructive",
      "--pm-destructive-foreground",
      "--pm-info",
      "--pm-info-foreground",
      "--pm-success",
      "--pm-success-foreground",
      "--pm-warning",
      "--pm-warning-foreground",
      "--pm-danger",
      "--pm-danger-foreground",
      "--pm-overlay",
      "--pm-selection",
    ]) {
      expect(lightTokens, `${token} missing from light theme`).toContain(token);
      expect(darkTokens, `${token} missing from dark theme`).toContain(token);
    }

    expect(tokenSource).toContain("--pm-ring-width: 2px;");
    expect(tokenSource).toContain("--pm-ring-offset: 2px;");
    expect(tokenSource).not.toContain("--pm-focus-ring-width");
    expect(tokenSource).not.toContain("--pm-focus-ring-offset");

    const componentDeclarations = [
      ...componentTokenSource.matchAll(declarationPattern),
    ].map((match) => match[1]);
    expect(new Set(componentDeclarations).size).toBe(
      componentDeclarations.length,
    );

    const declared = new Set<string>();
    for (const file of walk(path.join(packageRoot, "src"))) {
      if (!file.endsWith(".css")) continue;
      const source = fs.readFileSync(file, "utf8");
      for (const match of source.matchAll(declarationPattern))
        declared.add(match[1]);
    }

    const runtimeOwned = new Set<string>();
    for (const file of walk(path.join(packageRoot, "src"))) {
      if (
        !/\.(?:ts|tsx)$/.test(file) ||
        /\.(?:test|spec)\./.test(file) ||
        file.includes(`${path.sep}demo${path.sep}`)
      )
        continue;
      const source = fs.readFileSync(file, "utf8");
      for (const match of source.matchAll(/["'](--pm-[a-z0-9_-]+)["']/gi)) {
        runtimeOwned.add(match[1]);
      }
    }

    for (const file of walk(path.join(packageRoot, "src"))) {
      if (!file.endsWith(".css")) continue;
      const source = fs.readFileSync(file, "utf8");
      // Obsolete focus-ring spellings must not return in a component file.
      expect(
        source,
        `${relative(file)} uses obsolete focus-ring tokens`,
      ).not.toMatch(/--pm-focus-ring-(?:width|offset)\b/);
      for (const match of source.matchAll(
        /var\(\s*(--pm-[a-z0-9_-]+)(\s*,[^)]*)?\)/gi,
      )) {
        const token = match[1];
        const hasFallback = Boolean(match[2]?.trim());
        expect(
          declared.has(token) || runtimeOwned.has(token) || hasFallback,
          `${relative(file)} references undefined Plugmatica token ${token}`,
        ).toBe(true);
      }
    }
  });
  it("keeps page, elevated, card, and subtle surfaces semantically distinct", () => {
    const tokenSource = read("src/foundations/tokens/tokens.css");
    const primitives = declarationValues(
      cssBlock(tokenSource, "/* ========= PRIMITIVES ========= */"),
    );
    const brand = declarationValues(
      cssBlock(tokenSource, "/* ========= BRAND DEFAULTS"),
    );

    for (const [theme, marker] of [
      ["light", "/* Light */"],
      ["dark", "/* Dark */"],
    ] as const) {
      const values = new Map([
        ...primitives,
        ...brand,
        ...declarationValues(cssBlock(tokenSource, marker)),
      ]);
      const resolved = (token: string) => resolveTokenValue(token, values);
      const background = resolved("--pm-background");

      expect(
        resolved("--pm-background-elevated"),
        `${theme} elevated surface must differ from page background`,
      ).not.toBe(background);
      expect(
        resolved("--pm-card"),
        `${theme} card surface must differ from page background`,
      ).not.toBe(background);
      expect(
        resolved("--pm-surface-subtle"),
        `${theme} subtle surface must differ from page background`,
      ).not.toBe(background);
      expect(
        resolved("--pm-shell-chrome-bg"),
        `${theme} shell chrome must differ from page background`,
      ).not.toBe(background);

      // Both themes currently use border-led surfaces. Preserve this
      // baseline instead of reintroducing elevation in only the light theme.
      expect(resolved("--pm-surface-elevation-shadow")).toBe("none");
    }

    const componentTokenSource = read(
      "src/foundations/tokens/component-tokens.css",
    );
    expect(componentTokenSource).toContain(
      "--pm-card-shadow: var(--pm-surface-elevation-shadow);",
    );
    expect(componentTokenSource).toContain(
      "--pm-panel-shadow: var(--pm-surface-elevation-shadow);",
    );
  });

  it("keeps critical Light/Dark text and surface pairs at normal-text contrast", () => {
    const tokenSource = read("src/foundations/tokens/tokens.css");
    const contract = JSON.parse(
      read("src/foundations/tokens/contrast-contract.json"),
    ) as {
      normalTextMinimum: number;
      groups: Array<{
        label: string;
        foreground: string;
        backgrounds: string[];
      }>;
    };
    expect(contract.normalTextMinimum).toBeGreaterThanOrEqual(4.5);

    const primitives = declarationValues(
      cssBlock(tokenSource, "/* ========= PRIMITIVES ========= */"),
    );
    const brand = declarationValues(
      cssBlock(tokenSource, "/* ========= BRAND DEFAULTS"),
    );
    const themes = {
      light: new Map([
        ...primitives,
        ...brand,
        ...declarationValues(cssBlock(tokenSource, "/* Light */")),
      ]),
      dark: new Map([
        ...primitives,
        ...brand,
        ...declarationValues(cssBlock(tokenSource, "/* Dark */")),
      ]),
    };

    for (const [theme, values] of Object.entries(themes)) {
      for (const group of contract.groups) {
        for (const background of group.backgrounds) {
          const ratio = contrastRatio(group.foreground, background, values);
          expect(
            ratio,
            `${theme} ${group.label}: ${group.foreground} on ${background} is ${ratio.toFixed(2)}:1`,
          ).toBeGreaterThanOrEqual(contract.normalTextMinimum);
        }
      }
    }
  });

  it("keeps component tokens valid, consumed, and centrally owned", () => {
    const tokenFile = path.join(
      packageRoot,
      "src/foundations/tokens/component-tokens.css",
    );
    const tokenSource = fs.readFileSync(tokenFile, "utf8");
    const declarations = new Map<string, string>();
    for (const match of tokenSource.matchAll(declarationPattern)) {
      declarations.set(match[1], match[2]);
    }

    const foundationSource = read("src/foundations/tokens/tokens.css");
    const foundationDeclarations = new Set(
      [...foundationSource.matchAll(declarationPattern)].map(
        (match) => match[1],
      ),
    );
    const dependencies = new Map(
      [...declarations].map(([name, value]) => [name, tokenReferences(value)]),
    );

    for (const [owner, refs] of dependencies) {
      for (const token of refs) {
        expect(
          declarations.has(token) || foundationDeclarations.has(token),
          `${owner} references undefined token ${token}`,
        ).toBe(true);
      }
    }

    // Explicit density selectors adapt central tokens; they do not create
    // local design values. The only Card shadows permitted are aliases to
    // centrally declared compact/relaxed variants (never literal spacing).
    const allowedOverrides = new Set(["--pm-btn-icon-size", "--pm-btn-radius"]);
    const cardDensityAliases = new Set([
      "--pm-card-padding-x",
      "--pm-card-padding-y",
      "--pm-card-section-gap",
    ]);
    const externallyReferenced = new Set<string>();
    for (const file of walk(path.join(packageRoot, "src"))) {
      if (!/\.(?:css|tsx?|mjs)$/.test(file) || file === tokenFile) continue;
      const source = fs.readFileSync(file, "utf8");
      for (const token of tokenReferences(source)) {
        if (declarations.has(token)) externallyReferenced.add(token);
      }
      if (
        file.endsWith(".css") &&
        file.includes(`${path.sep}components${path.sep}`)
      ) {
        for (const match of source.matchAll(declarationPattern)) {
          const token = match[1];
          if (cardDensityAliases.has(token) && declarations.has(token)) {
            expect(relative(file)).toBe(
              "src/components/surfaces/card/Card.css",
            );
            expect(
              match[2].trim(),
              `${token} must select only an approved central density token`,
            ).toMatch(new RegExp(`^var\\(${token}-(?:compact|relaxed)\\)$`));
          } else {
            expect(
              !declarations.has(token) || allowedOverrides.has(token),
              `${relative(file)} shadows public component token ${token}`,
            ).toBe(true);
          }
        }
      }
    }

    const live = new Set<string>();
    const visit = (token: string) => {
      if (live.has(token) || !declarations.has(token)) return;
      live.add(token);
      for (const dependency of dependencies.get(token) ?? []) visit(dependency);
    };
    for (const token of externallyReferenced) visit(token);

    expect(
      [...declarations.keys()].filter((token) => !live.has(token)).sort(),
      "component tokens must be transitively consumed by shipping source",
    ).toEqual([]);
  });

  it("keeps reusable components intrinsically responsive", () => {
    const viewportAllowlist = new Set([
      "src/components/layout/page/Page.css",
      "src/components/layout/container/Container.css",
      "src/components/ui/date-picker/DatePicker.css",
      // ColorPicker is a portal. Its popover width already uses viewport
      // collision bounds; the narrow-grid breakpoint intentionally follows
      // the viewport rather than its 15rem popover content box.
      "src/components/ui/color-picker/ColorPicker.css",
    ]);
    const colorPicker = read("src/components/ui/color-picker/ColorPicker.css");
    expect(colorPicker).toContain(
      "calc(100vw - 2 * var(--pm-popover-viewport-inset))",
    );

    for (const file of walk(componentsRoot)) {
      if (!file.endsWith(".css")) continue;
      const fileRelative = relative(file);
      const source = fs.readFileSync(file, "utf8");
      if (/@media[^\{]*(?:max-width\s*:|width\s*<=)/i.test(source)) {
        expect(
          viewportAllowlist.has(fileRelative),
          `${fileRelative} uses viewport max-width instead of intrinsic/container layout`,
        ).toBe(true);
      }
      expect(
        source,
        `${fileRelative} must not use word-break: break-all`,
      ).not.toMatch(/word-break\s*:\s*break-all/i);
    }

    const contracts: Array<[string, string]> = [
      ["src/components/navigation/breadcrumb/Breadcrumb.css", "pm-breadcrumb"],
      ["src/components/navigation/stepper/Stepper.css", "pm-stepper"],
      ["src/components/navigation/pagination/Pagination.css", "pm-pagination"],
      ["src/components/layout/page-header/PageHeader.css", "pm-page-header"],
      ["src/components/feedback/banner/Banner.css", "pm-banner"],
      ["src/components/feedback/callout/Callout.css", "pm-callout"],
      ["src/components/ui/calendar/Calendar.css", "pm-calendar"],
      ["src/components/ui/transfer/Transfer.css", "pm-transfer"],
      ["src/components/ui/time-picker/TimePicker.css", "pm-time-range-picker"],
      ["src/components/ui/input/otp/OtpInput.css", "pm-otp"],
    ];

    for (const [file, name] of contracts) {
      const source = read(file);
      expect(source).toContain(`container-name: ${name}`);
      expect(source).toContain("container-type: inline-size");
      expect(source).toContain(`@container ${name}`);
    }

    // Tabs responds to actual list overflow rather than a fixed container
    // breakpoint. Preserve the intrinsic shrink/scroll contract; the mounted
    // Tabs tests and verify:geometry cover visibility and scroll behaviour.
    const tabs = read("src/components/navigation/tabs/Tabs.css");
    const strip = cssBlock(tabs, ".pm-tabs-strip {");
    expect(strip).toMatch(/display:\s*flex\s*;/);
    expect(strip).toMatch(/inline-size:\s*100%\s*;/);
    expect(strip).toMatch(/min-inline-size:\s*0\s*;/);
    expect(strip).toMatch(/box-sizing:\s*border-box\s*;/);
    const list = cssBlock(tabs, ".pm-tabs-strip .pm-tabs-list {");
    expect(list).toMatch(/flex:\s*1\s+1\s+0%\s*;/);
    expect(list).toMatch(/min-inline-size:\s*0\s*;/);
    expect(list).toMatch(/box-sizing:\s*border-box\s*;/);
    const horizontal = cssBlock(
      tabs,
      '.pm-tabs-list[data-orientation="horizontal"] {',
    );
    expect(horizontal).toMatch(/overflow-x:\s*auto\s*;/);
    expect(horizontal).toMatch(/overflow-y:\s*hidden\s*;/);
    expect(horizontal).toMatch(/overscroll-behavior-inline:\s*contain\s*;/);
    const control = cssBlock(tabs, ".pm-tabs-scroll-control {");
    expect(control).toMatch(/flex:\s*0\s+0\s+auto\s*;/);
    expect(tabs).not.toMatch(/(?:-webkit-)?mask-image\s*:/);
  });

  it("keeps resilience and theme contracts reachable from shipping CSS", () => {
    const resilience = read("src/foundations/css/resilience.css");
    for (const [marker, label] of [
      ["prefers-reduced-motion", "reduced motion"],
      ["forced-colors: active", "forced colours"],
      [".pm-dialog-content", "dialog narrow/zoom"],
      [".pm-tabs-list", "tabs overflow"],
      [".pm-pagination", "pagination overflow"],
      [".pm-calendar-header", "calendar narrow layout"],
    ] as const) {
      expect(resilience, `missing ${label} resilience`).toContain(marker);
    }

    for (const entry of [
      "src/foundations/css/components-only.entry.css",
      "src/foundations/css/tailwind-entry.css",
    ]) {
      const source = read(entry);
      expect(source).toContain('@import "./resilience.css"');
      expect(source).toContain("@custom-variant dark");
      expect(source).toContain('[data-theme="dark"]');
    }

    const tailwindEntry = read("src/foundations/css/tailwind-entry.css");
    expect(tailwindEntry).toContain("background: hsl(var(--pm-background))");
    expect(tailwindEntry).not.toContain("--pm-bg");

    const themeAliases = read("src/foundations/css/theme.aliases.css");
    for (const role of [
      "background",
      "foreground",
      "primary",
      "primary-foreground",
      "accent",
      "accent-foreground",
      "border",
      "ring",
    ]) {
      expect(themeAliases).toContain(
        `--color-sidebar-${role}: hsl(var(--pm-sidebar-${role}))`,
      );
    }
  });

  it("keeps Sidebar native-link navigation on Sidebar semantic colours", () => {
    const navMenu = read("src/components/navigation/nav-menu/NavMenu.css");

    expect(navMenu).toContain(
      ".pm-sidebar-root .pm-nav-root a.pm-nav-item-main:link",
    );
    expect(navMenu).toContain(
      'a.pm-nav-item-main[data-variant="default"][data-active="true"]',
    );
    expect(navMenu).toContain(
      "color: hsl(var(--pm-sidebar-accent-foreground))",
    );
  });

  it("preserves nested NavMenu indentation outside component layers", () => {
    const navMenu = read("src/components/navigation/nav-menu/NavMenu.css");

    // Verify both the component layer and the unlayered host-CSS override.
    // Matching just the first rule would miss a host reset that flattens it.
    const layered = cssBlock(navMenu, "@layer components {");
    const unlayered = navMenu.replace(`@layer components {${layered}}`, "");
    for (const scope of [layered, unlayered]) {
      const sublist = cssBlock(scope, ".pm-nav-sublist {");
      expect(sublist).toMatch(/margin:\s*var\(--pm-nav-sub-offset\) 0 0;/);
      expect(sublist).toMatch(
        /margin-inline-start:\s*var\(--pm-nav-sub-margin\);/,
      );
      expect(sublist).toMatch(/padding:\s*0;/);
      expect(sublist).toMatch(
        /padding-inline-start:\s*var\(--pm-nav-sub-indent\);/,
      );
      expect(sublist).not.toMatch(/(?:margin|padding)-(?:left|right)\s*:/);
    }
    expect(navMenu).not.toMatch(
      /\.pm-nav-root,\s*\.pm-nav-sublist,\s*\.pm-nav-footer\s*\{[\s\S]*?padding-left:\s*0/,
    );
  });

  it("keeps component CSS token-driven and within the stacking/theme contract", () => {
    for (const file of walk(componentsRoot)) {
      if (!file.endsWith(".css")) continue;
      const source = fs.readFileSync(file, "utf8");
      expect(
        source,
        `${relative(file)} contains a literal component colour`,
      ).not.toMatch(
        /:\s*(?:#[0-9a-f]{3,8}\b|rgba?\(|(?:white|black)(?=\s*[;,)]))/i,
      );
    }

    for (const file of walk(path.join(packageRoot, "src"))) {
      if (!/\.(?:css|tsx?)$/.test(file)) continue;
      const source = fs.readFileSync(file, "utf8");
      if (file.endsWith(".css")) {
        expect(
          source,
          `${relative(file)} uses legacy .dark selector`,
        ).not.toMatch(/(^|\s)\.dark(?=[\s.>:#\[])/m);
      }
      expect(
        source,
        `${relative(file)} uses an unsafe high inline z-index`,
      ).not.toMatch(/zIndex\s*:\s*(?:[2-9]\d{2,}|\d{4,})/);
    }
  });

  it("keeps every component stylesheet reachable from shipping CSS", () => {
    const indexSource = read("src/foundations/css/components.index.css");
    for (const file of walk(componentsRoot).filter((item) =>
      item.endsWith(".css"),
    )) {
      const relativeFromSrc = path
        .relative(path.join(packageRoot, "src"), file)
        .split(path.sep)
        .join("/");
      const importPath = `../../${relativeFromSrc}`;
      expect(
        indexSource.includes(`@import "${importPath}"`) ||
          indexSource.includes(`@import '${importPath}'`),
        `${relative(file)} is not reachable from components.index.css`,
      ).toBe(true);
    }

    for (const entry of [
      "src/foundations/css/components-only.entry.css",
      "src/foundations/css/tailwind-entry.css",
    ]) {
      const source = read(entry);
      expect(
        source.includes('@import "./components.index.css"') ||
          source.includes("@import './components.index.css'"),
        `${entry} must import components.index.css`,
      ).toBe(true);
    }
  });
});
