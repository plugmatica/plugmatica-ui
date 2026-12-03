import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { npmEnvironment } from "./npm-environment.mjs";
import { test } from "node:test";
import {
  javascriptString,
  prepareCatalogue,
  modes,
} from "./catalogue/prepare.mjs";
import { collectCatalogue } from "../.storybook/demo-catalogue.mjs";
import {
  collectExportTargets,
  verifyMetadata,
  verifyFileList,
} from "./verify-release-contents.mjs";
import {
  PACKAGES,
  NATIVE_CASES,
  validateRegistryLock,
  validateReleaseInputs,
  validateNativeReport,
  assertAllowedSpecifier,
} from "../packages/ui-kit/scripts/release/standalone-fixture/acceptance.mjs";

const integrity = `sha512-${Buffer.alloc(64, 1).toString("base64")}`;
const releases = Object.fromEntries(
  PACKAGES.map((name) => [name, { version: "0.1.0", integrity }]),
);
const lock = () => ({
  lockfileVersion: 3,
  packages: {
    "": {
      dependencies: Object.fromEntries(
        PACKAGES.map((name) => [name, releases[name].version]),
      ),
    },
    ...Object.fromEntries(
      PACKAGES.map((name) => [
        `node_modules/${name}`,
        {
          version: releases[name].version,
          integrity,
          resolved: `https://registry.npmjs.org/${name}/-/${name.split("/")[1]}-0.1.0.tgz`,
        },
      ]),
    ),
  },
});
test("real workspace has exactly the approved beta packages and registry manifests", () =>
  verifyMetadata());

test("UI release guard depends only on repository-owned publication and pinned protocol checks", () => {
  const { scripts } = JSON.parse(
    fs.readFileSync(new URL("../package.json", import.meta.url), "utf8"),
  );
  assert.deepEqual(scripts["release:guard"].split(" && "), [
    "pnpm run verify:contents",
    "pnpm run verify:protocol --release",
  ]);
  assert.equal(
    scripts["verify:contents"],
    "node scripts/verify-release-contents.mjs",
  );
  assert.equal(
    scripts["verify:protocol"],
    "node packages/semantic-contracts/scripts/protocol.mjs --check",
  );
  assert(
    scripts["release:check"].split(" && ").includes("pnpm run release:guard"),
  );
});
test("export traversal rejects unsafe paths and finds all conditions", () => {
  assert.deepEqual(
    collectExportTargets({
      ".": {
        types: "./dist/index.d.ts",
        import: "./dist/index.js",
        default: "./dist/index.js",
      },
      "./styles.css": "./dist/styles.css",
    }),
    ["dist/index.d.ts", "dist/index.js", "dist/styles.css"],
  );
  for (const invalid of [
    "../outside.js",
    "./../outside.js",
    "./dist//x.js",
    "./dist\\x.js",
    null,
  ])
    assert.throws(() => collectExportTargets(invalid));
});
function pnpmEnvironmentFixture() {
  const names = [
    "prefer-workspace-packages",
    "verify-deps-before-run",
    "npm-globalconfig",
    "link-workspace-packages",
    "recursive",
    "_jsr-registry",
  ];
  return Object.fromEntries(
    names.flatMap((name) => [
      [`npm_config_${name}`, "fixture"],
      [`NPM_CONFIG_${name.replaceAll("-", "_").toUpperCase()}`, "fixture"],
      [`npm_config_${name.replaceAll("-", "_")}`, "fixture"],
    ]),
  );
}
test("npm subprocess environment removes pnpm-only options without hiding npm diagnostics", () => {
  const inherited = {
    ...pnpmEnvironmentFixture(),
    PATH: "/fixture/bin",
    npm_config_registry: "https://registry.npmjs.org/",
    npm_config_globalconfig: "/fixture/global.npmrc",
    npm_config_userconfig: "/fixture/user.npmrc",
    npm_config_loglevel: "warn",
    NPM_CONFIG_STRICT_SSL: "true",
    HTTPS_PROXY: "http://proxy.example.invalid",
    NODE_EXTRA_CA_CERTS: "/fixture/ca.pem",
    NODE_AUTH_TOKEN: "fixture",
  };
  const original = { ...inherited };
  const clean = npmEnvironment(inherited);
  for (const key of Object.keys(pnpmEnvironmentFixture()))
    assert(!Object.hasOwn(clean, key), key);
  assert.deepEqual(
    clean,
    Object.fromEntries(
      Object.entries(original).filter(
        ([key]) => !Object.hasOwn(pnpmEnvironmentFixture(), key),
      ),
    ),
  );
  assert.deepEqual(
    inherited,
    original,
    "Parent environment must not be mutated",
  );
});
test("real npm dry-run inventories files without creating an archive", () => {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), "ui-publication-test-"));
  try {
    const manifest = {
      name: "@plugmatica/semantic-contracts",
      version: "0.1.0",
      files: ["dist", "README.md", "LICENSE"],
      exports: {
        ".": { types: "./dist/index.d.ts", import: "./dist/index.js" },
      },
    };
    fs.mkdirSync(path.join(base, "dist"));
    for (const [file, content] of Object.entries({
      "package.json": JSON.stringify(manifest),
      "README.md": "# Fixture\n",
      LICENSE: "Test license\n",
      "dist/index.js": "export {};\n",
      "dist/index.d.ts": "export {};\n",
      "private.txt": "excluded",
    }))
      fs.writeFileSync(path.join(base, file), content);
    const inventory = JSON.parse(
      execFileSync("npm", ["pack", "--dry-run", "--json", "--ignore-scripts"], {
        cwd: base,
        env: npmEnvironment({ ...process.env, ...pnpmEnvironmentFixture() }),
        encoding: "utf8",
      }),
    )[0];
    assert.equal(verifyFileList(base, manifest, inventory), 5);
    assert(!fs.readdirSync(base).some((file) => file.endsWith(".tgz")));
    assert.throws(
      () =>
        verifyFileList(base, manifest, {
          ...inventory,
          files: inventory.files.filter(
            (entry) => entry.path !== "dist/index.d.ts",
          ),
        }),
      /missing publication file/,
    );
    assert.throws(
      () =>
        verifyFileList(base, manifest, {
          ...inventory,
          files: [...inventory.files, { path: "private.txt", size: 8 }],
        }),
      /Unexpected publication path/,
    );
    assert.throws(
      () =>
        verifyFileList(base, manifest, {
          ...inventory,
          files: [...inventory.files, { path: "../outside", size: 1 }],
        }),
      /Unsafe publication path/,
    );
    fs.writeFileSync(path.join(base, "dist/index.js"), "changed");
    assert.throws(
      () => verifyFileList(base, manifest, inventory),
      /size changed/,
    );
    fs.unlinkSync(path.join(base, "dist/index.js"));
    fs.symlinkSync(
      path.join(base, "private.txt"),
      path.join(base, "dist/index.js"),
    );
    assert.throws(
      () => verifyFileList(base, manifest, inventory),
      /Invalid publication file/,
    );
  } finally {
    fs.rmSync(base, { recursive: true, force: true });
  }
});
test("exact registry versions and integrity are required", () => {
  validateReleaseInputs(releases);
  validateRegistryLock(lock(), releases);
  for (const change of [
    (x) => (x.packages[""].dependencies[PACKAGES[0]] = "beta"),
    (x) => (x.packages[`node_modules/${PACKAGES[0]}`].version = "0.2.0"),
    (x) =>
      (x.packages[`node_modules/${PACKAGES[0]}`].integrity =
        `sha512-${Buffer.alloc(64, 2).toString("base64")}`),
    (x) => delete x.packages[`node_modules/${PACKAGES[0]}`],
  ]) {
    const modified = lock();
    change(modified);
    assert.throws(() => validateRegistryLock(modified, releases));
  }
  assert.throws(() =>
    validateReleaseInputs({
      ...releases,
      [PACKAGES[0]]: { version: "beta", integrity },
    }),
  );
});
test("registry acceptance rejects local links, archives, aliases and host dependencies", () => {
  for (const change of [
    (x) => (x.packages[`node_modules/${PACKAGES[0]}`].link = true),
    (x) =>
      (x.packages[`node_modules/${PACKAGES[0]}`].resolved =
        "file:../package.tgz"),
    (x) =>
      (x.packages[`node_modules/${PACKAGES[0]}`].resolved =
        "https://example.invalid/package.tgz"),
    (x) => (x.packages[`node_modules/${PACKAGES[0]}`].name = "other-package"),
    (x) =>
      (x.packages["node_modules/@plugmatica/core-sdk"] = {
        ...x.packages[`node_modules/${PACKAGES[0]}`],
      }),
    (x) =>
      (x.packages["node_modules/@module-federation/runtime"] = {
        ...x.packages[`node_modules/${PACKAGES[0]}`],
      }),
  ]) {
    const modified = lock();
    change(modified);
    assert.throws(() => validateRegistryLock(modified, releases));
  }
});
test("published import boundaries retain the independent semantic owner", () => {
  assertAllowedSpecifier("./identity.js", PACKAGES[0]);
  assertAllowedSpecifier("@plugmatica/i18n/core", PACKAGES[2]);
  for (const name of [
    "@plugmatica/core-sdk",
    "@module-federation/runtime",
    "file:../a",
    "/outside/index.js",
  ])
    assert.throws(() => assertAllowedSpecifier(name, PACKAGES[2]));
  assert.throws(() => assertAllowedSpecifier("react", PACKAGES[0]));
});
test("all ten real consumer test names must pass without skips", () => {
  const report = {
    success: true,
    numTotalTests: 10,
    numPassedTests: 10,
    numFailedTests: 0,
    numPendingTests: 0,
    numTodoTests: 0,
    numFailedTestSuites: 0,
    testResults: [
      {
        status: "passed",
        assertionResults: NATIVE_CASES.map((title) => ({
          title,
          status: "passed",
          failureMessages: [],
        })),
      },
    ],
  };
  validateNativeReport(report);
  assert.throws(() => validateNativeReport({ ...report, numPendingTests: 1 }));
  const changed = structuredClone(report);
  changed.testResults[0].assertionResults[0].title = "unrelated test";
  assert.throws(() => validateNativeReport(changed));
  const actual = ["standalone.test.tsx", "ssr.test.tsx"]
    .map((file) =>
      fs.readFileSync(
        new URL(
          `../packages/ui-kit/scripts/release/standalone-fixture/src/${file}`,
          import.meta.url,
        ),
        "utf8",
      ),
    )
    .join("\n");
  for (const title of NATIVE_CASES)
    assert(actual.includes(title), `Missing actual consumer test: ${title}`);
});

test("catalogue source literals escape HTML delimiters and line separators", () => {
  const values = [
    "./sources/packages/ui-kit/src/components/ui/button/demo/basic",
    'quotes " and backslash \\',
    "</script><script>",
    "&<>\u2028\u2029\n\r\t\b\f\0",
    "\ud800",
    "",
  ];
  for (const value of values) {
    const literal = javascriptString(value);
    assert.equal(JSON.parse(literal), value, "Literal must preserve its value");
    assert.doesNotMatch(literal, /[<>\u2028\u2029]/u);
    assert.equal(literal[0], '"');
    assert.equal(literal.at(-1), '"');
  }
  assert.equal(javascriptString("</script>"), '"\\u003c/script\\u003e"');
  assert.throws(() => javascriptString(null));
});

test("packed catalogue preserves every canonical lazy import and export", () => {
  const project = fs.mkdtempSync(path.join(os.tmpdir(), "ui-catalogue-test-"));
  try {
    const expected = collectCatalogue()
      .flatMap((group) => group.demos)
      .map(({ id, source, exportName }) => ({ id, source, exportName }));
    const demos = prepareCatalogue(project);
    assert.deepEqual(demos, expected);
    const folder = path.join(project, "catalogue");
    const entries = fs.readFileSync(path.join(folder, "entries.ts"), "utf8");
    const rows = entries.split("\n").filter((line) => line.startsWith("  "));
    assert.equal(rows.length, demos.length);
    for (const [index, demo] of demos.entries()) {
      const match = rows[index].match(
        /^  ("(?:\\.|[^"\\])*"): \(\) => import\(("(?:\\.|[^"\\])*")\)\.then\(m => \(\{ default: m\.([\w$]+) \}\)\),$/u,
      );
      assert(match, `Invalid lazy import: ${demo.id}`);
      assert.equal(JSON.parse(match[1]), demo.id);
      assert.equal(JSON.parse(match[2]), `./sources/${demo.source.slice(0, -4)}`);
      assert.equal(match[3], demo.exportName);
      assert(fs.statSync(path.join(folder, "sources", demo.source)).isFile());
    }
    for (const mode of modes) {
      const entry = fs.readFileSync(path.join(folder, `${mode}.tsx`), "utf8");
      assert(entry.includes(`import "@plugmatica/ui-kit/${mode}.css";`));
      assert(entry.includes(`startCatalogue("${mode}");`));
      assert(fs.statSync(path.join(project, `catalogue-${mode}.html`)).isFile());
    }
  } finally {
    fs.rmSync(project, { recursive: true, force: true });
  }
});
