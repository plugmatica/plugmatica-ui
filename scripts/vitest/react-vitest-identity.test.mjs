import assert from "node:assert/strict";
import { createRequire } from "node:module";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { test } from "node:test";
import {
  reactVitestExternalDependencies,
  resolveReactVitestAliases,
} from "./react-vitest-identity.mjs";

const root = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../..",
);

function write(file, content) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content);
}

function fakeReactInstallation(nodeModulesDirectory, marker) {
  write(
    path.join(nodeModulesDirectory, "react/package.json"),
    JSON.stringify({
      name: "react",
      version: "19.2.7",
      main: "./index.js",
      exports: {
        ".": "./index.js",
        "./jsx-runtime": "./jsx-runtime.js",
        "./jsx-dev-runtime": "./jsx-dev-runtime.js",
      },
    }),
  );
  write(
    path.join(nodeModulesDirectory, "react/index.js"),
    `exports.identity = ${JSON.stringify(marker)};`,
  );
  write(
    path.join(nodeModulesDirectory, "react/jsx-runtime.js"),
    "module.exports = {};",
  );
  write(
    path.join(nodeModulesDirectory, "react/jsx-dev-runtime.js"),
    "module.exports = {};",
  );
  write(
    path.join(nodeModulesDirectory, "react-dom/package.json"),
    JSON.stringify({
      name: "react-dom",
      version: "19.2.7",
      exports: {
        ".": "./index.js",
        "./client": "./client.js",
        "./server": "./server.js",
      },
    }),
  );
  write(
    path.join(nodeModulesDirectory, "react-dom/client.js"),
    'module.exports = require("react");',
  );
  write(
    path.join(nodeModulesDirectory, "react-dom/index.js"),
    'module.exports = require("react");',
  );
  write(
    path.join(nodeModulesDirectory, "react-dom/server.js"),
    'module.exports = require("react");',
  );
}

test("React aliases follow Testing Library's renderer when a package and renderer have separate installs", (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "pm-vitest-react-split-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const packageDir = path.join(dir, "oss/packages/ui-kit");
  write(path.join(packageDir, "package.json"), '{"type":"module"}');

  // Reproduces the split-install resolution case: the test package
  // sees a nested node_modules while @testing-library/react sees root/node_modules.
  const rootModules = path.join(dir, "node_modules");
  const ossModules = path.join(dir, "oss/node_modules");
  fakeReactInstallation(rootModules, "testing-library-root");
  fakeReactInstallation(ossModules, "oss-package");
  write(
    path.join(rootModules, "@testing-library/react/package.json"),
    JSON.stringify({
      name: "@testing-library/react",
      version: "16.3.2",
      main: "index.js",
    }),
  );
  write(
    path.join(rootModules, "@testing-library/react/index.js"),
    'module.exports = require("react-dom/client");',
  );

  const fromPackage = createRequire(path.join(packageDir, "package.json"));
  const fromLibrary = createRequire(
    fromPackage.resolve("@testing-library/react"),
  );
  const libraryRendererPath = fromLibrary.resolve("react-dom/client");
  const libraryRendererRequire = createRequire(libraryRendererPath);
  assert.notEqual(fromPackage.resolve("react-dom/client"), libraryRendererPath);
  assert.notEqual(
    fromPackage.resolve("react"),
    libraryRendererRequire.resolve("react"),
  );

  const aliases = resolveReactVitestAliases(packageDir);
  assert.equal(aliases["react-dom/client"], libraryRendererPath);
  assert.equal(aliases["react-dom"], fromLibrary.resolve("react-dom"));
  assert.equal(
    aliases["react-dom/server"],
    fromLibrary.resolve("react-dom/server"),
  );
  assert.notEqual(
    aliases["react-dom/server"],
    `${aliases["react-dom"]}/server`,
  );
  for (const specifier of [
    "react",
    "react/jsx-runtime",
    "react/jsx-dev-runtime",
  ]) {
    assert.equal(aliases[specifier], libraryRendererRequire.resolve(specifier));
  }
  assert.equal(
    createRequire(aliases["react"])("react").identity,
    "testing-library-root",
  );
  assert.deepEqual(Object.keys(aliases), [
    "react/jsx-dev-runtime",
    "react/jsx-runtime",
    "react-dom/client",
    "react-dom/server",
    "react-dom",
    "react",
  ]);
});

test("single-install packages still resolve every React entrypoint from their renderer", (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "pm-vitest-react-single-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  write(path.join(dir, "package.json"), '{"type":"module"}');
  fakeReactInstallation(path.join(dir, "node_modules"), "only-install");
  write(
    path.join(dir, "node_modules/@testing-library/react/package.json"),
    JSON.stringify({
      name: "@testing-library/react",
      main: "index.js",
    }),
  );
  write(
    path.join(dir, "node_modules/@testing-library/react/index.js"),
    'module.exports = require("react-dom/client");',
  );

  const aliases = resolveReactVitestAliases(dir);
  const requireFromPackage = createRequire(path.join(dir, "package.json"));
  assert.equal(aliases["react"], requireFromPackage.resolve("react"));
  assert.equal(
    aliases["react-dom/client"],
    requireFromPackage.resolve("react-dom/client"),
  );
  assert.equal(
    aliases["react-dom/server"],
    requireFromPackage.resolve("react-dom/server"),
  );
  assert.equal(
    aliases["react/jsx-runtime"],
    requireFromPackage.resolve("react/jsx-runtime"),
  );
  assert.equal(
    aliases["react/jsx-dev-runtime"],
    requireFromPackage.resolve("react/jsx-dev-runtime"),
  );
});

test("UI Kit retains the exact runtime externalization boundary", () => {
  const ui = fs.readFileSync(
    path.join(root, "packages/ui-kit/vitest.config.ts"),
    "utf8",
  );
  assert.match(ui, /\.\.\.resolveReactVitestAliases\(__dirname\)/);
  assert.match(ui, /"@plugmatica\/ui-kit\/host"/);
  assert.match(ui, /reactVitestExternalDependencies/);
  assert.match(
    ui,
    /server:\s*\{\s*deps:\s*\{(?:\s|\/\/[^\n]*\n)*external:\s*reactVitestExternalDependencies/,
  );
});

test("installed smoke tests compare source React with Testing Library's actual DOM client", () => {
  for (const rel of ["packages/ui-kit/src/test/react-singleton.test.tsx"]) {
    const source = fs.readFileSync(path.join(root, rel), "utf8");
    assert.match(
      source,
      /createRequire\(\s*nativeRequire\.resolve\(\s*"@testing-library\/react"\s*,?\s*\)\s*,?\s*\)/,
    );
    assert.match(
      source,
      /testingLibraryRequire\.resolve\(\s*"react-dom\/client"\s*,?\s*\)/,
    );
    assert.match(source, /importedCreateRoot/);
    assert.match(source, /testingLibraryClient\.createRoot/);
    assert.match(source, /React\.useState/);
    assert.match(source, /rendererReact\.useState/);
    assert.match(source, /render\(/);
    assert.match(
      source,
      /__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE/,
    );
    assert.doesNotMatch(
      source,
      /createRequire\(\s*nativeRequire\.resolve\(\s*"react-dom\/client"\s*,?\s*\)\s*,?\s*\)/,
    );
  }
});

test("native externalization matches pnpm and classic React package entrypoints", () => {
  const matches = (specifier) =>
    reactVitestExternalDependencies.some((pattern) => pattern.test(specifier));
  for (const runtime of [
    "/repo/node_modules/react/index.js",
    "/repo/node_modules/react/jsx-runtime.js",
    "/repo/node_modules/react-dom/client.js",
    "/repo/node_modules/react-dom/cjs/react-dom-client.development.js",
    "/repo/node_modules/@testing-library/react/dist/pure.js",
    "/repo/node_modules/.pnpm/react@19.2.7/node_modules/react/index.js",
    "/repo/node_modules/.pnpm/react-dom@19.2.7_react@19.2.7/node_modules/react-dom/client.js",
    "/repo/node_modules/.pnpm/@testing-library+react@16.3.2/node_modules/@testing-library/react/dist/pure.js",
  ]) {
    assert.equal(
      matches(runtime),
      true,
      `React runtime escaped native externalization: ${runtime}`,
    );
  }
  for (const other of [
    "/repo/packages/ui-kit/src/components/ui/button/Button.tsx",
    "/repo/node_modules/react-hook-form/dist/index.cjs",
    "/repo/node_modules/@tanstack/react-query/build/modern/index.js",
    "/repo/node_modules/@radix-ui/react-dialog/dist/index.mjs",
  ]) {
    assert.equal(
      matches(other),
      false,
      `Accidentally externalized unrelated source: ${other}`,
    );
  }
});

test("UI Kit inlines DnD hooks without inlining the shared renderer", () => {
  const ui = fs.readFileSync(
    path.join(root, "packages/ui-kit/vitest.config.ts"),
    "utf8",
  );
  assert.match(
    ui,
    /inline:\s*\[\s*\/@dnd-kit\\\//,
    "UI Kit must inline DnD hooks that resolve OSS React natively",
  );
  assert.match(ui, /\.\.\.resolveReactVitestAliases\(__dirname\)/);
  assert.doesNotMatch(
    ui,
    /inline:\s*\[[^\]]*"react"/,
    "Do not inline the native React renderer",
  );
});

test("Graph dedupe targets only dependencies declared by Graph, never transitive owners", () => {
  const packageRoot = path.join(root, "packages/graph");
  const manifest = JSON.parse(
    fs.readFileSync(path.join(packageRoot, "package.json"), "utf8"),
  );
  const source = fs.readFileSync(
    path.join(packageRoot, "vitest.config.ts"),
    "utf8",
  );
  const match = source.match(/\bdedupe\s*:\s*(\[[^\]]*\])/);
  assert.ok(match, "Graph must retain its explicit shared-peer dedupe policy");
  const dedupe = JSON.parse(match[1]);
  const declared = new Set(
    Object.keys({
      ...manifest.dependencies,
      ...manifest.devDependencies,
      ...manifest.peerDependencies,
      ...manifest.optionalDependencies,
    }),
  );
  // Vite resolves deduped packages from this test package's root, not the
  // importing dependency. pnpm need not expose a dependency's internals here.
  assert.deepEqual(
    dedupe.filter((name) => !declared.has(name)),
    [],
    "Do not root-resolve UI Kit's i18n peer or React Flow's Zustand dependency from Graph",
  );
  for (const peer of [
    "react",
    "react-dom",
    "@xyflow/react",
    "@plugmatica/ui-kit",
  ]) {
    assert.ok(dedupe.includes(peer), `Keep Graph's shared peer: ${peer}`);
  }
  assert.match(
    source,
    /\.\.\.resolveReactVitestAliases\(import\.meta\.dirname\)/,
  );
  assert.match(source, /external:\s*reactVitestExternalDependencies/);
});
