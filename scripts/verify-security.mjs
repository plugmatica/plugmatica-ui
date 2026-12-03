import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { root, packageNames } from "./verify-release-contents.mjs";

export function validateLicences(
  inventory,
  policy,
  { emptyAllowed = false } = {},
) {
  assert(
    inventory && typeof inventory === "object" && !Array.isArray(inventory),
    "Invalid pnpm licence inventory",
  );
  assert.equal(policy.schemaVersion, 1);
  assert(
    Array.isArray(policy.allowedLicences) && policy.allowedLicences.length > 0,
  );
  const allowed = new Set(policy.allowedLicences);
  const groups = Object.entries(inventory);
  assert(
    emptyAllowed || groups.length > 0,
    "Unexpected empty production licence inventory",
  );
  for (const [licence, packages] of groups) {
    assert(
      Array.isArray(packages) && packages.length > 0,
      `Invalid licence group: ${licence}`,
    );
    assert(
      allowed.has(licence),
      `Unapproved licence: ${licence} (${packages.map((entry) => entry.name).join(", ")}); review policy before release`,
    );
    for (const entry of packages)
      assert(
        typeof entry.name === "string" && entry.name.length > 0,
        `Invalid package in ${licence} inventory`,
      );
  }
}

if (
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  const evidence = fs.mkdtempSync(
    path.join(os.tmpdir(), "plugmatica-security-"),
  );
  const policy = JSON.parse(
    fs.readFileSync(
      path.join(root, "release/dependency-licence-policy.json"),
      "utf8",
    ),
  );
  console.log(`Security evidence: ${evidence}`);
  const pnpm = (args, cwd = root) =>
    execFileSync("pnpm", args, {
      cwd,
      encoding: "utf8",
      maxBuffer: 32 * 1024 * 1024,
    });
  // Fail closed on advisories (all severities), connectivity or scanner errors.
  const audit = spawnSync(
    "pnpm",
    ["audit", "--prod", "--audit-level", "low", "--json"],
    { cwd: root, encoding: "utf8", maxBuffer: 32 * 1024 * 1024 },
  );
  if (audit.stdout)
    fs.writeFileSync(path.join(evidence, "audit.json"), audit.stdout);
  assert.equal(
    audit.error,
    undefined,
    "Could not run production dependency audit",
  );
  assert.equal(
    audit.status,
    0,
    `Production audit failed; inspect ${evidence}/audit.json and pnpm diagnostics: ${audit.stderr}`,
  );
  const report = JSON.parse(audit.stdout);
  assert(
    report && typeof report === "object" && !report.error,
    "Invalid production advisory response",
  );
  for (const name of packageNames) {
    const manifest = JSON.parse(
      fs.readFileSync(
        path.join(root, "packages", name, "package.json"),
        "utf8",
      ),
    );
    const inventory = pnpm(
      ["licenses", "list", "--prod", "--json"],
      path.join(root, "packages", name),
    );
    fs.writeFileSync(path.join(evidence, `${name}-licences.json`), inventory);
    validateLicences(JSON.parse(inventory), policy, {
      emptyAllowed:
        Object.keys(manifest.dependencies ?? {}).length === 0 &&
        Object.keys(manifest.optionalDependencies ?? {}).length === 0,
    });
  }
  // Copy only machine-generated reports, never npm config, logs or credentials.
  if (process.env.RELEASE_SECURITY_DIR) {
    const output = path.resolve(process.env.RELEASE_SECURITY_DIR);
    assert(
      !output.startsWith(fs.realpathSync(root) + path.sep) &&
        output !== fs.realpathSync(root),
      "Store evidence outside the source repository",
    );
    fs.cpSync(evidence, output, {
      recursive: true,
      errorOnExist: true,
      force: false,
    });
  }
  console.log(
    "Production advisory and licence policy gates passed; maintainer attribution review remains required.",
  );
}
