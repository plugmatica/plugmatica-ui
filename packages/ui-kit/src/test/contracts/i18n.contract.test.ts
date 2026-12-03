// @vitest-environment node

import * as fs from "node:fs";
import { createRequire } from "node:module";
import { describe, expect, it } from "vitest";
import { componentsRoot, relative, walk } from "./helpers";

function withoutComments(source: string): string {
  return source.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
}

describe("UI-owned chrome i18n contract", () => {
  const require = createRequire(import.meta.url);
  const commonCatalogPath = require.resolve(
    "@plugmatica/i18n/catalogs/common/en-GB.json",
  );
  const commonCatalog = JSON.parse(
    fs.readFileSync(commonCatalogPath, "utf8"),
  ) as Record<string, string>;
  const catalogKeys = new Set(Object.keys(commonCatalog));

  it("keeps UI-kit-owned labels in the shared catalog", () => {
    const forbiddenChrome = [
      "Please correct the following fields",
      "Something went wrong",
      "An unexpected error occurred. Please try again.",
      "Select files",
      "One-time password",
      "Decrease value",
      "Increase value",
      "Navigation footer",
      "Color presets",
      "Choose custom color",
      "Toggle Columns",
      "Open details",
      "Collapse timeline event",
      "Expand timeline event",
      "This field is required",
      "Loading suggestions…",
      "No suggestions",
      "Choose color. Current value",
    ];

    for (const file of walk(componentsRoot)) {
      if (!file.endsWith(".tsx")) continue;
      if (
        /[/\\]demo[/\\]/.test(file) ||
        /\.demo\.tsx$/.test(file) ||
        /\.test\.tsx$/.test(file)
      ) {
        continue;
      }

      const source = withoutComments(fs.readFileSync(file, "utf8"));
      expect(source, `${relative(file)} has a literal aria-label`).not.toMatch(
        /aria-label\s*=\s*["'][^"']+["']/,
      );
      expect(
        source,
        `${relative(file)} has a static template-literal aria-label`,
      ).not.toMatch(/aria-label\s*=\s*\{\s*`(?![^`]*\$\{)[^`]+`\s*\}/);

      for (const phrase of forbiddenChrome) {
        expect(
          source.includes(`"${phrase}"`) || source.includes(`'${phrase}'`),
          `${relative(file)} hard-codes UI chrome '${phrase}'`,
        ).toBe(false);
      }
    }
  });

  it("keeps every t() key present in the canonical shared common catalog", () => {
    for (const file of walk(componentsRoot)) {
      if (!file.endsWith(".tsx")) continue;
      if (
        /[/\\]demo[/\\]/.test(file) ||
        /\.demo\.tsx$/.test(file) ||
        /\.test\.tsx$/.test(file)
      ) {
        continue;
      }
      const source = withoutComments(fs.readFileSync(file, "utf8"));
      for (const match of source.matchAll(/\bt\(\s*["']([^"']+)["']/g)) {
        expect(
          catalogKeys.has(match[1]),
          `${relative(file)} uses missing translation key '${match[1]}'`,
        ).toBe(true);
      }
    }
  });
});
