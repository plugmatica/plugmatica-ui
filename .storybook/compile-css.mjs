// Compile the exact public UI entrypoint. Workshop chrome is not a utility source.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { verifyWorkshopCss, verifyPreviewHead } from "./verify-css.mjs";
import { verifyCompiledMode } from "../scripts/verify-css-isolation.mjs";

const root = fileURLToPath(new URL("../", import.meta.url));
export function stylesheetEntry(mode = "components") {
  assert(
    ["components", "styles"].includes(mode),
    "UI_STORYBOOK_CSS must be components or styles",
  );
  return mode === "components"
    ? "components-only.entry.css"
    : "tailwind-entry.css";
}
if (
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  const args = process.argv.slice(2);
  assert(
    args.length === 0 || (args.length === 1 && args[0] === "--watch"),
    "Usage: compile-css.mjs [--watch]",
  );
  const mode = process.env.UI_STORYBOOK_CSS ?? "components";
  const entry = stylesheetEntry(mode);
  mkdirSync(path.join(root, ".storybook/.generated"), { recursive: true });
  execFileSync(
    "pnpm",
    [
      "--dir",
      "packages/ui-kit",
      "exec",
      "tailwindcss",
      "-i",
      `./src/foundations/css/${entry}`,
      "-o",
      "../../.storybook/.generated/ui.css",
      ...(args.length ? ["--watch=always"] : []),
    ],
    { cwd: root, stdio: "inherit" },
  );
  if (!args.length) {
    verifyPreviewHead(
      readFileSync(path.join(root, ".storybook/preview-head.html"), "utf8"),
    );
    const css = readFileSync(
      path.join(root, ".storybook/.generated/ui.css"),
      "utf8",
    );
    verifyWorkshopCss(css);
    verifyCompiledMode(css, `${mode}.css`);
    console.log(
      `Workshop CSS PASS: ${mode}.css (${Buffer.byteLength(css)} bytes), compiled from the public entrypoint.`,
    );
  }
}
