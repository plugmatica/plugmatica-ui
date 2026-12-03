import assert from "node:assert/strict";

export const PACKAGES = Object.freeze(
  ["semantic-contracts", "i18n", "ui-kit", "data-viz", "graph"].map(
    (name) => `@plugmatica/${name}`,
  ),
);
export const SEMANTIC_OWNER = "@plugmatica/semantic-contracts";
export const NATIVE_CASES = Object.freeze([
  "the public semantic contract derives unchanged identities without a host",
  "ordinary UI uses the English catalogue without an i18n provider",
  "local operations run once and errors reach the owner without Plugin SDK",
  "React Hook Form identity, owner validation and submission work from npm packages",
  "the external i18n registry changes UI locale and retains catalogue fallback",
  "DataTable filters ordinary owner data without plugin runtime state",
  "DataTable sorts and selects owner rows through accessible controls",
  "DropdownMenu skips disabled commands and restores keyboard focus",
  "CSS-aware Vite SSR imports UI and renderer-free data visualisations",
  "full-chart prerender emits an accessible placeholder, not server ECharts",
]);
function exactSet(actual, expected, label) {
  assert(Array.isArray(actual), `${label} must be an array`);
  assert.equal(new Set(actual).size, actual.length, `Duplicate ${label}`);
  assert.deepEqual(
    [...actual].sort(),
    [...expected].sort(),
    `Incomplete or unexpected ${label}`,
  );
}

export function assertUiOwner(manifest) {
  assert.equal(manifest.name, "@plugmatica/ui-kit");
  assert(
    typeof manifest.dependencies?.[SEMANTIC_OWNER] === "string",
    "UI Kit must depend on the semantic contracts package",
  );
  for (const field of [
    "dependencies",
    "devDependencies",
    "peerDependencies",
    "optionalDependencies",
  ]) {
    assert(
      !Object.hasOwn(manifest[field] ?? {}, "@plugmatica/core-sdk"),
      `Unexpected Core SDK dependency: ${field}`,
    );
  }
}
export function assertAllowedSpecifier(specifier, owner) {
  if (specifier.startsWith("@plugmatica/")) {
    const name = specifier.split("/").slice(0, 2).join("/");
    assert(PACKAGES.includes(name), `${owner} leaks ${specifier}`);
  }
  assert(
    !specifier.startsWith("@module-federation/"),
    `Federation import: ${specifier}`,
  );
  assert(
    !/^(?:file:|link:|workspace:|[A-Za-z]:[\\/]|\/)/.test(specifier),
    `Source/path alias import: ${specifier}`,
  );
  if (owner === SEMANTIC_OWNER)
    assert(specifier.startsWith("."), `Foundation must not load ${specifier}`);
}
export function validateReleaseInputs(releases) {
  assert(
    releases && typeof releases === "object" && !Array.isArray(releases),
    "Missing release versions",
  );
  exactSet(Object.keys(releases), PACKAGES, "release package roster");
  for (const [name, release] of Object.entries(releases)) {
    assert(
      /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/.test(release.version),
      `Expected exact version: ${name}`,
    );
    assert(
      /^sha512-[A-Za-z0-9+/]{86}==$/.test(release.integrity),
      `Expected SHA-512 integrity: ${name}`,
    );
  }
}
export function validateRegistryLock(lock, releases, mode = "registry") {
  assert(["registry", "packed"].includes(mode), "Unknown consumer mode");
  validateReleaseInputs(releases);
  assert.equal(lock.lockfileVersion, 3, "Expected npm lockfile version 3");
  assert(
    lock.packages && typeof lock.packages === "object",
    "Missing installed lock graph",
  );
  const root = lock.packages[""];
  assert(root && !root.link, "Missing consumer root");
  exactSet(
    Object.keys(root.dependencies ?? {}).filter((name) =>
      name.startsWith("@plugmatica/"),
    ),
    PACKAGES,
    "consumer UI dependencies",
  );
  const specifier = (name) =>
    mode === "packed"
      ? `file:artifacts/${name.replace("@", "").replace("/", "-")}-${releases[name].version}.tgz`
      : releases[name].version;
  for (const name of PACKAGES)
    assert.equal(
      root.dependencies[name],
      specifier(name),
      `Non-exact root dependency: ${name}`,
    );
  const seen = new Set();
  for (const [location, entry] of Object.entries(lock.packages)) {
    if (location === "") continue;
    assert(
      location.startsWith("node_modules/") &&
        !location.split("/").includes("..") &&
        !location.includes("\\"),
      `Non-installed lock entry: ${location}`,
    );
    const name = location.slice(
      location.lastIndexOf("node_modules/") + "node_modules/".length,
    );
    assert(!entry.link, `Linked package is not standalone acceptance: ${name}`);
    assert(!entry.name || entry.name === name, `Aliased package: ${name}`);
    assert(
      !name.startsWith("@module-federation/"),
      `Federation dependency: ${name}`,
    );
    assert(
      typeof entry.version === "string" && entry.version.length > 0,
      `Missing version: ${name}`,
    );
    if (mode === "packed" && PACKAGES.includes(name)) {
      assert.equal(
        location,
        `node_modules/${name}`,
        `Duplicate packed UI package: ${name}`,
      );
      assert.equal(
        entry.resolved,
        specifier(name),
        `Unexpected packed artifact: ${name}`,
      );
    } else {
      const resolved = new URL(entry.resolved);
      assert(
        resolved.protocol === "https:" &&
          resolved.hostname === "registry.npmjs.org" &&
          !resolved.username &&
          !resolved.password &&
          !resolved.port,
        `Non-public registry dependency: ${name}`,
      );
    }
    assert(
      typeof entry.integrity === "string" &&
        /^sha(?:256|384|512)-\S+$/.test(entry.integrity),
      `Missing registry integrity: ${name}`,
    );
    if (name.startsWith("@plugmatica/")) {
      assert(PACKAGES.includes(name), `Forbidden installed package: ${name}`);
      assert.equal(
        entry.version,
        releases[name].version,
        `Unexpected installed version: ${name}`,
      );
      assert.equal(
        entry.integrity,
        releases[name].integrity,
        `Package integrity mismatch: ${name}`,
      );
      seen.add(name);
    }
  }
  exactSet([...seen], PACKAGES, "installed UI packages");
}
export function validateNativeReport(report) {
  assert.equal(report.success, true, "Native runner did not report success");
  for (const field of ["numTotalTests", "numPassedTests"])
    assert.equal(report[field], NATIVE_CASES.length, `Native ${field}`);
  for (const field of [
    "numFailedTests",
    "numPendingTests",
    "numTodoTests",
    "numFailedTestSuites",
  ])
    assert.equal(report[field], 0, `Native ${field}`);
  assert(
    Array.isArray(report.testResults) && report.testResults.length > 0,
    "Missing native suites",
  );
  const cases = report.testResults.flatMap((suite) => {
    assert.equal(suite.status, "passed", "Failed native suite");
    assert(Array.isArray(suite.assertionResults), "Missing native assertions");
    return suite.assertionResults;
  });
  exactSet(
    cases.map((value) => value.title),
    NATIVE_CASES,
    "native case names",
  );
  for (const result of cases) {
    assert.equal(
      result.status,
      "passed",
      `Native case did not pass: ${result.title}`,
    );
    assert.deepEqual(
      result.failureMessages,
      [],
      `Native case has failures: ${result.title}`,
    );
  }
}
