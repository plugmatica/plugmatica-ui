import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { npmEnvironment } from "./npm-environment.mjs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

export const root = fileURLToPath(new URL("../", import.meta.url));
export const packageNames = Object.freeze([
  "semantic-contracts",
  "i18n",
  "ui-kit",
  "data-viz",
  "graph",
]);
const registry = "https://registry.npmjs.org/";
const repository = "git+https://github.com/plugmatica/plugmatica-ui.git";
const readJson = (file) => JSON.parse(fs.readFileSync(file, "utf8"));
const exactVersion = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/;
const versionRange = /^[~^]?\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/;

export function collectExportTargets(value) {
  if (typeof value === "string") {
    assert(value.startsWith("./"), `Invalid export target: ${value}`);
    const target = value.slice(2);
    assert(
      !target
        .split("/")
        .some((part) => part === ".." || part === "." || !part) &&
        !target.includes("\\"),
      `Invalid export target: ${value}`,
    );
    return [target];
  }
  assert(value && typeof value === "object", "Invalid export map");
  return [...new Set(Object.values(value).flatMap(collectExportTargets))];
}

function equalSet(actual, expected, label) {
  assert.equal(new Set(actual).size, actual.length, `Duplicate ${label}`);
  assert.deepEqual([...actual].sort(), [...expected].sort(), label);
}

function allowedFiles(name) {
  return [
    "dist",
    "README.md",
    "LICENSE",
    ...(name === "i18n" ? ["catalogs"] : []),
    ...(["data-viz", "graph"].includes(name) ? ["THIRD_PARTY_NOTICES.md"] : []),
  ];
}

function regularFiles(directory) {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const file = path.join(directory, entry.name);
    assert(!entry.isSymbolicLink(), `Symlink in package output: ${file}`);
    if (entry.isDirectory()) return regularFiles(file);
    assert(entry.isFile(), `Not a regular package file: ${file}`);
    return [file];
  });
}

export function verifyMetadata(base = root) {
  assert.equal(
    readJson(path.join(base, "package.json")).private,
    true,
    "The workspace root is not publishable",
  );
  const policy = readJson(path.join(base, "release/ui-package-policy.json"));
  equalSet(
    Object.keys(policy.packages),
    packageNames.map((name) => `@plugmatica/${name}`),
    "Public package roster",
  );
  const directories = fs.readdirSync(path.join(base, "packages"), {
    withFileTypes: true,
  });
  assert(
    directories.every((entry) => entry.isDirectory()),
    "Unexpected entry in packages/",
  );
  equalSet(
    directories.map((entry) => entry.name),
    packageNames,
    "Workspace package roster",
  );

  for (const name of packageNames) {
    const directory = path.join(base, "packages", name);
    const manifest = readJson(path.join(directory, "package.json"));
    assert.equal(manifest.name, `@plugmatica/${name}`);
    assert(
      exactVersion.test(manifest.version),
      `Invalid release version: ${manifest.name}`,
    );
    assert.notEqual(manifest.private, true);
    assert.equal(manifest.license, "MIT");
    assert.equal(manifest.type, "module");
    assert.deepEqual(manifest.publishConfig, {
      access: "public",
      provenance: true,
      tag: "beta",
      registry,
    });
    assert.equal(manifest.repository.url, repository);
    assert.equal(manifest.repository.directory, `packages/${name}`);
    assert.equal(manifest.plugmatica.stability, "beta");
    equalSet(
      manifest.files,
      allowedFiles(name),
      `${manifest.name} publication allowlist`,
    );

    const record = policy.packages[manifest.name];
    assert.equal(record.path, `packages/${name}`);
    equalSet(
      Object.keys(manifest.exports),
      Object.keys(record.exports),
      `${manifest.name} approved exports`,
    );

    for (const field of [
      "dependencies",
      "peerDependencies",
      "optionalDependencies",
      "devDependencies",
    ]) {
      for (const [dependency, version] of Object.entries(
        manifest[field] ?? {},
      )) {
        assert(
          versionRange.test(version),
          `${manifest.name}: non-registry version for ${dependency}`,
        );
        if (dependency.startsWith("@plugmatica/"))
          assert(
            packageNames.includes(dependency.slice("@plugmatica/".length)),
            `${manifest.name}: unexpected dependency ${dependency}`,
          );
      }
    }

    for (const file of allowedFiles(name).filter(
      (file) => file.endsWith(".md") || file === "LICENSE",
    ))
      assert(
        fs.lstatSync(path.join(directory, file)).isFile(),
        `${manifest.name}: missing ${file}`,
      );

    assert(
      fs
        .readFileSync(path.join(directory, "LICENSE"))
        .equals(fs.readFileSync(path.join(base, "LICENSE"))),
      `${manifest.name}: license differs from repository`,
    );

    if (name === "semantic-contracts") {
      assert.deepEqual(
        manifest.dependencies ?? {},
        {},
        "Semantic contracts must stay dependency-free",
      );
      assert.deepEqual(
        manifest.peerDependencies ?? {},
        {},
        "Semantic contracts must stay peer-free",
      );
    }
  }

  console.log(
    `Release metadata verified: ${packageNames.length} public packages; registry dependencies and beta defaults.`,
  );
}

export function verifyFileList(directory, manifest, inventory) {
  assert.equal(inventory.name, manifest.name);
  assert.equal(inventory.version, manifest.version);
  assert(
    Array.isArray(inventory.files) && inventory.files.length > 0,
    `${manifest.name}: empty publication`,
  );

  const names = inventory.files.map((entry) => entry.path);
  assert.equal(
    new Set(names).size,
    names.length,
    `${manifest.name}: duplicate publication paths`,
  );

  const name = manifest.name.slice("@plugmatica/".length);
  const allowed = allowedFiles(name);

  for (const entry of inventory.files) {
    const file = entry.path;
    assert(
      typeof file === "string" &&
        !file.includes("\\") &&
        !file.split("/").some((part) => !part || part === "." || part === ".."),
      `Unsafe publication path: ${file}`,
    );
    assert(
      file === "package.json" ||
        allowed.some((item) => file === item || file.startsWith(`${item}/`)),
      `Unexpected publication path: ${manifest.name}/${file}`,
    );
    assert(
      !/(?:^|\/)(?:demo(?:-support)?|tests?|REMOVE__[^/]*)(?:\/|$)|\.(?:test|spec|demo)\.[^/]+$|\.(?:tgz|zip|log|bak|old|orig|rej)$/.test(
        file,
      ),
      `Development debris in publication: ${file}`,
    );
    assert(
      !file
        .split("/")
        .some(
          (part) =>
            part.startsWith(".") ||
            /^(?:delete\.txt|credentials(?:\..*)?|id_(?:rsa|ed25519)|[^/]+\.(?:pem|key|p12|pfx))$/i.test(
              part,
            ),
        ),
      `Sensitive or local publication path: ${file}`,
    );

    const target = path.join(directory, file);
    assert(
      fs.lstatSync(target).isFile() &&
        fs
          .realpathSync(target)
          .startsWith(fs.realpathSync(directory) + path.sep),
      `Invalid publication file: ${file}`,
    );
    assert.equal(
      fs.statSync(target).size,
      entry.size,
      `Publication file size changed: ${file}`,
    );
  }

  const required = [
    "package.json",
    "README.md",
    "LICENSE",
    ...collectExportTargets(manifest.exports).filter(
      (target) => !target.includes("*"),
    ),
  ];

  if (allowed.includes("THIRD_PARTY_NOTICES.md"))
    required.push("THIRD_PARTY_NOTICES.md");

  if (name === "i18n") {
    const catalogues = regularFiles(path.join(directory, "catalogs")).map(
      (file) => path.relative(directory, file).split(path.sep).join("/"),
    );
    assert(catalogues.length > 0, "i18n catalogues are empty");
    required.push(...catalogues);
  }

  for (const file of required)
    assert(
      names.includes(file),
      `${manifest.name}: missing publication file ${file}`,
    );

  return names.length;
}

function verifyDependencyLicense(directory, name, expected, entry = name) {
  const require = createRequire(path.join(directory, "package.json"));
  let current = path.dirname(require.resolve(entry));

  while (current !== path.dirname(current)) {
    const file = path.join(current, "package.json");

    if (fs.existsSync(file) && readJson(file).name === name) {
      assert.equal(
        readJson(file).license,
        expected,
        `${name}: upstream licence changed; review before release`,
      );
      assert(
        ["LICENSE", "LICENSE.md", "LICENSE.txt", "LICENSE-MIT", "LICENCE"].some(
          (value) => fs.existsSync(path.join(current, value)),
        ),
        `${name}: missing upstream licence`,
      );
      return;
    }

    current = path.dirname(current);
  }

  throw new Error(`Cannot locate ${name} licence`);
}

export function verifyContents(base = root) {
  verifyMetadata(base);

  // Preserve the existing npm environment policy, but do not forward
  // pnpm-specific workspace overrides to the npm CLI.
  const env = { ...npmEnvironment() };

  for (const key of Object.keys(env)) {
    if (key.toLowerCase() === "npm_config_overrides") {
      delete env[key];
    }
  }

  for (const name of packageNames) {
    const directory = path.join(base, "packages", name);
    const manifest = readJson(path.join(directory, "package.json"));

    // npm itself computes the publication list; dry-run never writes a package archive.
    const results = JSON.parse(
      execFileSync("npm", ["pack", "--dry-run", "--json", "--ignore-scripts"], {
        cwd: directory,
        env,
        encoding: "utf8",
        maxBuffer: 16 * 1024 * 1024,
      }),
    );

    assert.equal(
      results.length,
      1,
      `${manifest.name}: expected one publication inventory`,
    );

    const count = verifyFileList(directory, manifest, results[0]);

    if (name === "graph")
      verifyDependencyLicense(directory, "@xyflow/react", "MIT");
    if (name === "data-viz")
      verifyDependencyLicense(
        directory,
        "echarts",
        "Apache-2.0",
        "echarts/core",
      );

    console.log(
      `${manifest.name}@${manifest.version}: ${count} publication files verified.`,
    );
  }
}

if (
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  assert(
    process.argv.length === 2 ||
      (process.argv.length === 3 && process.argv[2] === "--source"),
    "Usage: verify-release-contents.mjs [--source]",
  );

  if (process.argv[2] === "--source") verifyMetadata();
  else verifyContents();
}
