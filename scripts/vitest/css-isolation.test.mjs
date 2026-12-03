import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import {
  entries,
  sourceDirectives,
  verifyCompiledMode,
  verifyProbeOutput,
} from "../verify-css-isolation.mjs";
const root = fileURLToPath(new URL("../../", import.meta.url));
const cssRoot = path.join(root, "packages/ui-kit/src/foundations/css");
const read = (name) => fs.readFileSync(path.join(cssRoot, name), "utf8");
function walk(directory) {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const name = path.join(directory, entry.name);
    return entry.isDirectory() ? walk(name) : [name];
  });
}
test("public CSS entries disable auto-discovery and scan only approved owner implementation paths", () => {
  for (const [mode, entry] of Object.entries(entries)) {
    const css = read(entry);
    const expected =
      mode === "styles.css"
        ? '@import "tailwindcss" source(none);'
        : '@import "tailwindcss/utilities" layer(utilities) source(none);';
    assert(css.includes(expected));
    assert.deepEqual(css.match(/^@source\b[^;]*;/gm), sourceDirectives);
    assert(
      css.includes("@layer properties, theme, base, components, utilities;"),
    );
  }
  for (const file of walk(path.join(root, "packages/ui-kit/src"))) {
    if (
      file.endsWith(".css") &&
      !Object.values(entries).includes(path.basename(file))
    )
      assert.doesNotMatch(fs.readFileSync(file, "utf8"), /@source\s/, file);
    if (
      /\.[jt]sx?$/.test(file) &&
      !/[/\\](?:demo|test|demo-support)[/\\]|\.(?:test|spec|stories)\.[jt]sx?$/.test(
        file,
      )
    ) {
      assert.doesNotMatch(
        fs.readFileSync(file, "utf8"),
        /\bimport\s+(?:[^;\n]+\s+from\s+)?["'][^"']+\.css["']/,
        `${file}: raw CSS must not bypass the public UI stylesheet`,
      );
    }
  }
});
test("compiled stylesheet checks reject missing implementation CSS, preflight mismatch and leaked utility probes", () => {
  const minimal =
    ["pm-btn", "pm-stack", "pm-grid", "pm-kbd", "pm-calendar", "pm-stepper"]
      .map((name) => `.${name}{display:block}`)
      .join("") + ".sr-only{position:absolute}";
  const reset =
    "*,::before,::file-selector-button{box-sizing:border-box;margin:0}";
  assert.doesNotThrow(() => verifyCompiledMode(minimal, "components.css"));
  assert.doesNotThrow(() => verifyCompiledMode(minimal + reset, "styles.css"));
  assert.throws(
    () => verifyCompiledMode(minimal + reset, "components.css"),
    /preflight/,
  );
  assert.throws(() => verifyCompiledMode(minimal, "styles.css"), /preflight/);
  assert.throws(
    () =>
      verifyCompiledMode(
        minimal.replace(".sr-only", ".wrong"),
        "components.css",
      ),
    /owner utility/,
  );
  const owner = ".probe{--pm-css-isolation-owner:9876}";
  assert.doesNotThrow(() =>
    verifyProbeOutput(minimal + owner, "components.css"),
  );
  assert.throws(
    () => verifyProbeOutput(minimal, "components.css"),
    /owner utility discovery missing/,
  );
  for (const name of [
    "demo",
    "test",
    "spec",
    "story",
    "docs",
    "fixture",
    "setup",
    "consumer",
    "workshop",
  ])
    assert.throws(
      () =>
        verifyProbeOutput(
          minimal + owner + `.probe{--pm-css-isolation-${name}:9876}`,
          "components.css",
        ),
      /utility discovery leaked/,
    );
});
