#!/usr/bin/env node
// Build-time CSS artifact used by the Graph and Data Viz public packages.
import fs from "node:fs";
import path from "node:path";

const packageRoot = process.cwd();
const source = path.join(packageRoot, "src", "styles.css");
const dist = path.join(packageRoot, "dist");
if (!fs.existsSync(source))
  throw new Error(`Missing source stylesheet: ${source}`);
if (!fs.existsSync(path.join(packageRoot, "package.json"))) {
  throw new Error(`Expected a public package root: ${packageRoot}`);
}
fs.mkdirSync(dist, { recursive: true });
fs.copyFileSync(source, path.join(dist, "styles.css"));
