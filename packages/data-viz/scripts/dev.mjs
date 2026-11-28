#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const sourceStyle = path.join(root, "src", "styles.css");
const distDir = path.join(root, "dist");
const distStyle = path.join(distDir, "styles.css");

fs.rmSync(distDir, { recursive: true, force: true });
fs.mkdirSync(distDir, { recursive: true });

function copyStyles() {
  fs.mkdirSync(distDir, { recursive: true });
  fs.copyFileSync(sourceStyle, distStyle);
}

copyStyles();

const pnpm = process.platform === "win32" ? "pnpm.cmd" : "pnpm";
const child = spawn(
  pnpm,
  [
    "exec",
    "tsup",
    "src/index.ts",
    "--format",
    "esm",
    "--dts",
    "--splitting",
    "--inject-style",
    "--watch",
  ],
  {
    cwd: root,
    stdio: "inherit",
    shell: false,
  },
);

const watcher = fs.watch(sourceStyle, { persistent: true }, () => {
  try {
    copyStyles();
  } catch (error) {
    console.error(`Failed to refresh Data Viz styles: ${error.message}`);
  }
});

function shutdown(signal) {
  watcher.close();
  if (!child.killed) child.kill(signal);
}

for (const signal of ["SIGINT", "SIGTERM"]) {
  process.on(signal, () => {
    shutdown(signal);
    process.exit(0);
  });
}

child.on("exit", (code, signal) => {
  watcher.close();
  if (signal) process.kill(process.pid, signal);
  process.exit(code ?? 0);
});
