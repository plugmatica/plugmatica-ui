#!/usr/bin/env node
/** Positive/negative controls for the actual pinned Tailwind CLI, never edit live source. */
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const owner = path.join(root, "packages/ui-kit");
export const entries = Object.freeze({
  "components.css": "components-only.entry.css",
  "styles.css": "tailwind-entry.css",
});
export const sourceDirectives = Object.freeze([
  '@source "../../components/**/*.{ts,tsx}";',
  '@source "../../extensions/**/*.{ts,tsx}";',
  '@source "../../foundations/**/*.{ts,tsx}";',
  '@source "../../navigation.tsx";',
  '@source not "../../**/demo/**";',
  '@source not "../../**/*.test.{ts,tsx}";',
  '@source not "../../**/*.spec.{ts,tsx}";',
  '@source not "../../**/*.stories.{ts,tsx}";',
]);
const preflight =
  /::file-selector-button[^{}]*\{[^{}]*box-sizing\s*:\s*border-box[^{}]*\}/;
export function verifyCompiledMode(css, mode) {
  assert(Object.hasOwn(entries, mode), `Unknown stylesheet: ${mode}`);
  assert.equal(
    preflight.test(css),
    mode === "styles.css",
    `${mode}: wrong preflight contract`,
  );
  assert(
    !/@(?:apply|source|config|reference|tailwind)\s/.test(css),
    `${mode}: uncompiled Tailwind directives`,
  );
  for (const name of [
    "pm-btn",
    "pm-stack",
    "pm-grid",
    "pm-kbd",
    "pm-calendar",
    "pm-stepper",
  ])
    assert(css.includes(`.${name}`), `${mode}: missing ${name}`);
  // CopyButton and DescriptionList still use the internally compiled sr-only utility.
  assert.match(
    css,
    /\.sr-only\s*\{[^{}]*position\s*:\s*absolute\b/,
    `${mode}: missing owner utility`,
  );
}
const probes = Object.freeze({
  "src/components/__owner-probe.tsx": "owner",
  "src/components/__probe/demo/basic.tsx": "demo",
  "src/components/__probe/probe.test.tsx": "test",
  "src/components/__probe/probe.spec.tsx": "spec",
  "src/components/__probe/probe.stories.tsx": "story",
  "src/components/__probe/index.md": "docs",
  "src/demo-support/__probe.tsx": "fixture",
  "src/test/__probe.tsx": "setup",
  "consumer/__probe.tsx": "consumer",
  ".storybook/__probe.tsx": "workshop",
});
export function verifyProbeOutput(css, mode) {
  verifyCompiledMode(css, mode);
  for (const name of Object.values(probes)) {
    const found = new RegExp(`--pm-css-isolation-${name}\\s*:\\s*9876\\b`).test(
      css,
    );
    assert.equal(
      found,
      name === "owner",
      `${mode}: ${name} utility discovery ${found ? "leaked" : "missing"}`,
    );
  }
}
export function verifyCssIsolation() {
  const temporary = fs.mkdtempSync(
    path.join(os.tmpdir(), "plugmatica-css-isolation-"),
  );
  try {
    // A complete disposable copy of the CSS graph, not the workspace or demos
    // edited in place. Link only the installed compiler/dependencies for resolution.
    fs.cpSync(path.join(owner, "src"), path.join(temporary, "src"), {
      recursive: true,
    });
    for (const file of ["package.json", "tailwind.config.js"])
      fs.copyFileSync(path.join(owner, file), path.join(temporary, file));
    fs.symlinkSync(
      path.join(owner, "node_modules"),
      path.join(temporary, "node_modules"),
      "junction",
    );
    // Execute the installed CLI directly: do not let pnpm attempt dependency
    // verification or package-manager installation inside the disposable copy.
    const cli = path.join(owner, "node_modules/@tailwindcss/cli");
    const manifest = JSON.parse(
      fs.readFileSync(path.join(cli, "package.json"), "utf8"),
    );
    const bin =
      typeof manifest.bin === "string"
        ? manifest.bin
        : manifest.bin?.tailwindcss;
    assert(
      typeof bin === "string",
      "Missing installed Tailwind CLI executable",
    );
    for (const [relative, name] of Object.entries(probes)) {
      const target = path.join(temporary, relative);
      fs.mkdirSync(path.dirname(target), { recursive: true });
      fs.writeFileSync(
        target,
        `<div className="[--pm-css-isolation-${name}:9876]" />\n`,
        { flag: "wx" },
      );
    }
    for (const [name, entry] of Object.entries(entries)) {
      verifyCompiledMode(
        fs.readFileSync(path.join(owner, "dist", name), "utf8"),
        name,
      );
      const output = path.join(temporary, name);
      execFileSync(
        process.execPath,
        [
          path.resolve(cli, bin),
          "-i",
          path.join(temporary, "src/foundations/css", entry),
          "-o",
          output,
          "--minify",
        ],
        { cwd: temporary, stdio: "inherit" },
      );
      verifyProbeOutput(fs.readFileSync(output, "utf8"), name);
      console.log(
        `${name}: owner utility retained, all nine non-owner probes excluded, public selectors and preflight contract verified`,
      );
    }
  } finally {
    fs.rmSync(temporary, { recursive: true, force: true, maxRetries: 3 });
  }
}
if (
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
)
  verifyCssIsolation();
