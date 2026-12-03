import { test } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import ts from "typescript";
import { execFileSync } from "node:child_process";
import { npmEnvironment } from "../../../../scripts/npm-environment.mjs";
import { collectExportTargets } from "../../../../scripts/verify-release-contents.mjs";

test("UI Kit publication contents preserve exports, JSON imports and CSS contracts", async () => {
  const root = process.cwd();
  const failures = [];
  for (const required of [
    "dist/index.js",
    "dist/index.d.ts",
    "dist/host.js",
    "dist/host.d.ts",
    "dist/components.css",
    "dist/styles.css",
  ]) {
    if (!fs.existsSync(path.join(root, required)))
      failures.push(
        `${required}: build artifact is missing; run the package build before publication verification`,
      );
  }
  if (failures.length) {
    console.error(failures.join("\n"));
    throw new Error("Verification failed");
  }

  const manifest = JSON.parse(
    fs.readFileSync(path.join(root, "package.json"), "utf8"),
  );
  const inventory = JSON.parse(
    execFileSync("npm", ["pack", "--dry-run", "--json", "--ignore-scripts"], {
      cwd: root,
      env: npmEnvironment(),
      encoding: "utf8",
    }),
  )[0];
  const names = new Set<string>(
    inventory.files.map((entry: { path: string }) => entry.path),
  );
  for (const required of [
    "package.json",
    "README.md",
    "LICENSE",
    "dist/index.js",
    "dist/index.d.ts",
    "dist/host.js",
    "dist/host.d.ts",
  ]) {
    if (!names.has(required))
      failures.push(`${required}: missing from npm publication`);
  }

  for (const target of collectExportTargets(manifest.exports)) {
    if (!names.has(target))
      failures.push(
        `package export './${target}' does not exist in the npm publication`,
      );
  }

  if (JSON.stringify(manifest).includes("workspace:"))
    failures.push("publication manifest still contains a workspace: protocol");

  if (!manifest.dependencies?.["@plugmatica/semantic-contracts"])
    failures.push(
      "published UI must depend on the canonical semantic-contracts package",
    );
  for (const field of [
    "dependencies",
    "peerDependencies",
    "optionalDependencies",
  ]) {
    for (const dependency of Object.keys(manifest[field] ?? {})) {
      if (
        /^@plugmatica\/(?:core-sdk|plugin-sdk|api-client|auth-client)$/.test(
          dependency,
        )
      )
        failures.push(
          `published UI ${field} leaks platform dependency ${dependency}`,
        );
    }
  }

  // JSON catalogues are external to this library's JS bundles. A plain ESM
  // JSON import works in Vite builds but fails under Node's ESM loader.
  // Inspect the emitted JS, not only its TypeScript source, because lowering
  // to ES2022 can silently strip the required JSON import attribute.
  for (const name of names) {
    if (!/^dist\/.*\.js$/.test(name)) continue;
    const content = fs.readFileSync(path.join(root, name));
    const output = ts.createSourceFile(
      name,
      content.toString("utf8"),
      ts.ScriptTarget.Latest,
      true,
      ts.ScriptKind.JS,
    );
    for (const statement of output.statements) {
      if (
        !ts.isImportDeclaration(statement) ||
        !ts.isStringLiteral(statement.moduleSpecifier) ||
        !statement.moduleSpecifier.text.endsWith(".json")
      )
        continue;
      const hasJsonAttribute =
        statement.attributes?.token === ts.SyntaxKind.WithKeyword &&
        statement.attributes.elements.some(
          (attribute) =>
            attribute.name.text === "type" && attribute.value.text === "json",
        );
      if (!hasJsonAttribute) {
        failures.push(
          `${name}: external JSON import ${statement.moduleSpecifier.text} ` +
            'must preserve `with { type: "json" }` in the published ESM output',
        );
      }
    }
  }
  for (const name of names) {
    if (/^src\//.test(name))
      failures.push(`${name}: source tree leaked into published package`);
    if (
      /(?:^|\/)(?:REMOVE__[^/]*|[^/]+\.(?:old|bak|orig|rej)|[^/]+~)$/i.test(
        name,
      )
    )
      failures.push(`${name}: release debris would be published`);
    if (/^dist\/components\/.*\/index\.(?:m?js|cjs)$/i.test(name))
      failures.push(
        `${name}: unsupported per-component JS entry bundle would be published`,
      );
    if (
      /^dist\/.*(?:\.test|\.demo)\.d\.ts(?:\.map)?$/i.test(name) ||
      /^dist\/.*\/demo\//i.test(name) ||
      /^dist\/demo-support\//i.test(name)
    ) {
      failures.push(
        `${name}: test/demo declarations leaked into published package`,
      );
    }

    if (name.endsWith(".css")) {
      const allowedCss = new Set([
        "dist/components.css",
        "dist/styles.css",
        "dist/foundations/tokens/tokens.css",
        "dist/foundations/tokens/component-tokens.css",
        "dist/foundations/css/tailwind-theme-bridge.css",
      ]);
      if (!allowedCss.has(name)) {
        failures.push(
          `${name}: unintended raw CSS leaked into published package`,
        );
      }
    }
  }

  const packageFiles = new Set(manifest.files ?? []);
  if (!packageFiles.has("dist"))
    failures.push("publication manifest must include dist in files");
  if (manifest.license !== "MIT")
    failures.push("publication manifest license must be MIT");

  if (failures.length) {
    console.error(failures.join("\n"));
    throw new Error("Verification failed");
  }
  console.log(`UI Kit publication contents OK (${names.size} files).`);
});
