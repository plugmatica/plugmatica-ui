#!/usr/bin/env node
/** Publish only documented CSS entry points, without tsup's duplicate CSS sidecar. */
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  rmSync,
} from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const packageRoot = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
for (const name of [
  "foundations/tokens/tokens.css",
  "foundations/tokens/component-tokens.css",
  "foundations/css/tailwind-theme-bridge.css",
]) {
  const source = resolve(packageRoot, "src", name);
  const destination = resolve(packageRoot, "dist", name);
  mkdirSync(dirname(destination), { recursive: true });
  copyFileSync(source, destination);
}

// Component CSS is already supplied via components.css and styles.css. The
// auto-extracted tsup index.css duplicates these rules and is not a public API.
const extracted = resolve(packageRoot, "dist/index.css");
if (existsSync(extracted)) {
  const sidecarImport = /["']\.\/index\.css["']/;
  for (const entry of ["index.js", "host.js", "semantic.js"]) {
    const javascript = resolve(packageRoot, "dist", entry);
    if (
      existsSync(javascript) &&
      sidecarImport.test(readFileSync(javascript, "utf8"))
    ) {
      throw new Error(
        `${entry} imports index.css; cannot safely drop the extracted stylesheet`,
      );
    }
  }
  rmSync(extracted);
  rmSync(`${extracted}.map`, { force: true });
}
