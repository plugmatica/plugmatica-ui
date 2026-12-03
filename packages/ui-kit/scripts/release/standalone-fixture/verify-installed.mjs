import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { spawnSync } from "node:child_process";
import ts from "typescript";
import {
  PACKAGES,
  SEMANTIC_OWNER,
  validateRegistryLock,
  assertUiOwner,
  assertAllowedSpecifier,
} from "./acceptance.mjs";

const root = fs.realpathSync(process.cwd());
const input = JSON.parse(fs.readFileSync("acceptance-input.json", "utf8"));
validateRegistryLock(
  JSON.parse(fs.readFileSync("package-lock.json", "utf8")),
  input.releases,
  input.mode,
);
const allowed = new Set(PACKAGES);
const npm = process.platform === "win32" ? "npm.cmd" : "npm";
const result = spawnSync(npm, ["ls", "--all", "--json"], {
  cwd: root,
  encoding: "utf8",
  maxBuffer: 32 * 1024 * 1024,
});
assert.equal(result.error, undefined);
assert.equal(result.status, 0, result.stderr || result.stdout);
const tree = JSON.parse(result.stdout);
const npmVersion = spawnSync(npm, ["--version"], {
  cwd: root,
  encoding: "utf8",
});
assert.equal(npmVersion.status, 0, "Cannot record the install toolchain");
function inspect(node) {
  for (const [name, child] of Object.entries(node.dependencies ?? {})) {
    assert(
      !name.startsWith("@plugmatica/") || allowed.has(name),
      `SDK/host package installed: ${name}`,
    );
    assert(
      !name.startsWith("@module-federation/"),
      `Federation is not a standalone prerequisite: ${name}`,
    );
    inspect(child);
  }
}
inspect(tree);
function installed(name, from = root) {
  let directory = from;
  while (directory === root || directory.startsWith(root + path.sep)) {
    const candidate = path.join(directory, "node_modules", name);
    if (fs.existsSync(path.join(candidate, "package.json"))) {
      const real = fs.realpathSync(candidate);
      assert(
        real.startsWith(path.join(root, "node_modules") + path.sep),
        `External source/parent node_modules leaked: ${real}`,
      );
      return real;
    }
    const parent = path.dirname(directory);
    if (parent === directory) break;
    directory = parent;
  }
  throw new Error(`Cannot resolve ${name} from ${from}`);
}
const owners = [...allowed].map((name) => [name, installed(name)]);
const identities = {};
for (const name of [
  "react",
  "react-dom",
  "react-hook-form",
  "@plugmatica/i18n",
  SEMANTIC_OWNER,
  "@plugmatica/ui-kit",
  "@xyflow/react",
]) {
  const resolved = new Set([
    installed(name),
    ...owners
      .filter(([owner]) => owner !== name)
      .map(([, dir]) => installed(name, dir)),
  ]);
  assert.equal(
    resolved.size,
    1,
    `${name} has multiple physical module identities`,
  );
  identities[name] = path.relative(root, [...resolved][0]);
}
function files(directory) {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const file = path.join(directory, entry.name);
    assert(!entry.isSymbolicLink(), `Symlink in installed artifact: ${file}`);
    return entry.isDirectory() ? files(file) : [file];
  });
}
function imports(file) {
  const source = ts.createSourceFile(
    file,
    fs.readFileSync(file, "utf8"),
    ts.ScriptTarget.Latest,
    true,
  );
  const references = [];
  function visit(node) {
    if (
      (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) &&
      node.moduleSpecifier &&
      ts.isStringLiteral(node.moduleSpecifier)
    )
      references.push(node.moduleSpecifier.text);
    if (
      ts.isCallExpression(node) &&
      (node.expression.kind === ts.SyntaxKind.ImportKeyword ||
        (ts.isIdentifier(node.expression) &&
          node.expression.text === "require")) &&
      node.arguments.length === 1 &&
      ts.isStringLiteral(node.arguments[0])
    )
      references.push(node.arguments[0].text);
    if (
      ts.isImportEqualsDeclaration(node) &&
      ts.isExternalModuleReference(node.moduleReference) &&
      node.moduleReference.expression &&
      ts.isStringLiteral(node.moduleReference.expression)
    )
      references.push(node.moduleReference.expression.text);
    if (
      ts.isImportTypeNode(node) &&
      ts.isLiteralTypeNode(node.argument) &&
      ts.isStringLiteral(node.argument.literal)
    )
      references.push(node.argument.literal.text);
    ts.forEachChild(node, visit);
  }
  visit(source);
  return references;
}
const packages = [];
for (const [name, dir] of owners) {
  const manifest = JSON.parse(
    fs.readFileSync(path.join(dir, "package.json"), "utf8"),
  );
  assert.equal(manifest.name, name);
  assert.equal(manifest.version, input.releases[name].version);
  if (name === "@plugmatica/ui-kit") assertUiOwner(manifest);
  for (const file of files(path.join(dir, "dist")).filter((file) =>
    /\.(?:[cm]?js|[cm]?ts)$/.test(file),
  )) {
    for (const specifier of imports(file)) {
      assertAllowedSpecifier(specifier, name);
      if (specifier.startsWith("."))
        assert(
          path
            .resolve(path.dirname(file), specifier)
            .startsWith(dir + path.sep),
          `Relative source escape in ${file}: ${specifier}`,
        );
    }
  }
  const css = Object.entries(manifest.exports).filter(([entry]) =>
    entry.endsWith(".css"),
  );
  for (const [entry, target] of css) {
    assert.equal(
      typeof target,
      "string",
      `CSS export must address an asset: ${name}${entry}`,
    );
    assert(
      fs.statSync(path.join(dir, target)).isFile(),
      `Missing CSS asset: ${name}${entry}`,
    );
  }
  packages.push({
    name,
    version: manifest.version,
    cssExports: css.map(([entry]) => entry),
  });
}
// The /core entry's local module graph must remain React-free; the package
// itself intentionally still declares React peers for its separate React API.
const i18n = installed("@plugmatica/i18n");
const seen = new Set();
function visitCore(file) {
  if (seen.has(file)) return;
  seen.add(file);
  for (const specifier of imports(file)) {
    assert(
      !/^react(?:-dom)?(?:\/|$)/.test(specifier),
      `i18n/core imports React: ${file}`,
    );
    if (specifier.startsWith("."))
      visitCore(path.resolve(path.dirname(file), specifier));
  }
}
visitCore(path.join(i18n, "dist/core.js"));
fs.mkdirSync("evidence", { recursive: true });
fs.writeFileSync(
  "evidence/installed.json",
  JSON.stringify(
    {
      status: "PASS",
      node: process.version,
      platform: process.platform,
      arch: process.arch,
      npm: npmVersion.stdout.trim(),
      packages,
      identities,
      packageLockSha256: crypto
        .createHash("sha256")
        .update(fs.readFileSync("package-lock.json"))
        .digest("hex"),
    },
    null,
    2,
  ) + "\n",
);
console.log(
  `Installed standalone closure verified: five packages, ${SEMANTIC_OWNER} owner, no plugin/host/federation, physical singletons, JS/declarations and CSS exports.`,
);
