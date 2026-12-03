#!/usr/bin/env node
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { auditDependencyIdentity } from "./vitest/dependency-identity.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const policy = JSON.parse(
  fs.readFileSync(path.join(root, "release/ui-package-policy.json"), "utf8"),
);
const owners = [
  ".",
  ...Object.values(policy.packages).map((record) => record.path),
];
const report = auditDependencyIdentity(root, owners);
assert.equal(
  report.observations.length,
  owners.length,
  "Workshop and every UI owner must be installed/present",
);
assert.deepEqual(
  report.issues,
  [],
  `UI dependency identity failed: ${report.issues.join("; ")}`,
);
console.log(
  `Workshop and UI dependency identity PASS: ${report.observations.length} owners; real package/renderer paths, no aliases.`,
);
