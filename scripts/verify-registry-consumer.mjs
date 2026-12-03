import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { npmEnvironment } from "./npm-environment.mjs";
import { fileURLToPath } from "node:url";
import { validateLicences } from "./verify-security.mjs";
import {
  archiveName,
  integrityOf,
  packCandidate,
  readCandidate,
  waitForPublished,
} from "./release-candidate.mjs";
import { prepareCatalogue, modes } from "./catalogue/prepare.mjs";
import { verifyCatalogueBrowser } from "./catalogue/browser.mjs";
import { verifyCompiledMode } from "./verify-css-isolation.mjs";
import {
  PACKAGES,
  validateReleaseInputs,
  validateRegistryLock,
  validateNativeReport,
} from "../packages/ui-kit/scripts/release/standalone-fixture/acceptance.mjs";

const root = fileURLToPath(new URL("../", import.meta.url));
const fixture = path.join(
  root,
  "packages/ui-kit/scripts/release/standalone-fixture",
);
const registry = "https://registry.npmjs.org/";
const args = process.argv.slice(2);
assert(
  args.length === 0 ||
    (args.length === 1 && args[0] === "--packed") ||
    (args.length === 2 &&
      (args[0] === "--published-candidate" ||
        (args[0] === "--packed" && args[1] === "--catalogue"))),
  "Usage: verify-registry-consumer.mjs [--packed [--catalogue] | --published-candidate directory]",
);
const mountCatalogue = args[0] === "--packed" && args[1] === "--catalogue";
const mode = args[0] === "--packed" ? "packed" : "registry";
// All disposable files belong to one temporary directory, including default packs.
const temporary = fs.mkdtempSync(
  path.join(os.tmpdir(), `plugmatica-${mode}-consumer-`),
);
const project = path.join(temporary, "consumer");
const candidateOutput = process.env.RELEASE_CANDIDATE_DIR || undefined;
try {
  fs.mkdirSync(project);
  const env = npmEnvironment({
    ...process.env,
    NODE_PATH: "",
    NODE_OPTIONS: "",
  });
  // Neither mode inherits a workspace, user registry, token or npm overrides.
  for (const key of Object.keys(env))
    if (
      /^npm_config_/i.test(key) ||
      /^(?:NODE_AUTH_TOKEN|NPM_TOKEN)$/i.test(key)
    )
      delete env[key];
  for (const name of ["user.npmrc", "global.npmrc"])
    fs.writeFileSync(path.join(project, name), "");
  env.npm_config_userconfig = path.join(project, "user.npmrc");
  env.npm_config_globalconfig = path.join(project, "global.npmrc");
  const json = (file) => JSON.parse(fs.readFileSync(file, "utf8"));
  let releases;
  let directory;
  if (mode === "packed") {
    directory = packCandidate(
      path.resolve(candidateOutput ?? path.join(temporary, "candidate")),
    );
    releases = readCandidate(directory).releases;
  } else if (args[0] === "--published-candidate") {
    releases = readCandidate(
      path.resolve(args[1]),
      process.env.GITHUB_SHA,
      process.env.CANDIDATE_DIGEST,
    ).releases;
    await waitForPublished(releases);
  } else {
    releases = {};
    for (const name of PACKAGES) {
      const version = json(
        path.join(
          root,
          "packages",
          name.slice("@plugmatica/".length),
          "package.json",
        ),
      ).version;
      const integrity = JSON.parse(
        execFileSync(
          "npm",
          [
            "view",
            `${name}@${version}`,
            "dist.integrity",
            "--json",
            `--registry=${registry}`,
            "--prefer-online",
          ],
          { cwd: project, env, encoding: "utf8" },
        ),
      );
      releases[name] = { version, integrity };
    }
  }
  validateReleaseInputs(releases);
  for (const entry of fs.readdirSync(fixture, { withFileTypes: true })) {
    if (
      ["node_modules", "dist", "evidence", "package-lock.json"].includes(
        entry.name,
      )
    )
      continue;
    assert(
      !entry.isSymbolicLink(),
      `Unexpected fixture symlink: ${entry.name}`,
    );
    fs.cpSync(path.join(fixture, entry.name), path.join(project, entry.name), {
      recursive: true,
    });
  }
  const manifest = json(path.join(project, "package.json"));
  assert(
    !manifest.overrides && !manifest.workspaces,
    "Consumer must use ordinary npm resolution",
  );
  if (mode === "packed") {
    fs.mkdirSync(path.join(project, "artifacts"));
    // Canonical demo-only imports: declare the same supported ranges as their
    // owning UI Kit rather than relying on incidental npm hoisting.
    const ui = json(path.join(root, "packages/ui-kit/package.json"));
    for (const name of ["date-fns", "@tanstack/react-table"])
      manifest.devDependencies[name] = ui.dependencies[name];
  }
  for (const [name, { version, integrity }] of Object.entries(releases)) {
    if (mode === "packed") {
      const filename = archiveName(name, version);
      const target = path.join(project, "artifacts", filename);
      fs.copyFileSync(path.join(directory, filename), target);
      assert.equal(integrityOf(target), integrity);
      manifest.dependencies[name] = `file:artifacts/${filename}`;
    } else manifest.dependencies[name] = version;
  }
  fs.writeFileSync(
    path.join(project, "package.json"),
    JSON.stringify(manifest, null, 2) + "\n",
  );
  fs.writeFileSync(
    path.join(project, "acceptance-input.json"),
    JSON.stringify({ mode, releases }, null, 2) + "\n",
  );
  fs.mkdirSync(path.join(project, "evidence"));
  const run = (args, extraEnv = {}) =>
    execFileSync("npm", args, {
      cwd: project,
      env: { ...env, ...extraEnv },
      stdio: "inherit",
    });
  run([
    "install",
    `--registry=${registry}`,
    "--prefer-online",
    "--strict-peer-deps",
    "--no-audit",
    "--no-fund",
  ]);
  validateRegistryLock(
    json(path.join(project, "package-lock.json")),
    releases,
    mode,
  );
  for (const script of ["verify:installed", "typecheck", "test"])
    run(["run", script]);
  validateNativeReport(json(path.join(project, "evidence/native-tests.json")));
  run(["run", "build"]);
  assert(
    fs.statSync(path.join(project, "dist/index.html")).isFile(),
    "Production HTML is missing",
  );
  let catalogueEvidence;
  if (mode === "packed") {
    const demos = prepareCatalogue(project);
    run(["exec", "--", "tsc", "-p", "tsconfig.catalogue.json"]);
    for (const styleMode of modes) {
      verifyCompiledMode(
        fs.readFileSync(
          path.join(
            project,
            "node_modules/@plugmatica/ui-kit/dist",
            `${styleMode}.css`,
          ),
          "utf8",
        ),
        `${styleMode}.css`,
      );
      run(
        ["exec", "--", "vite", "build", "--config", "vite.catalogue.config.ts"],
        { PM_CATALOGUE_MODE: styleMode },
      );
      assert(
        fs
          .statSync(
            path.join(
              project,
              "catalogue-dist",
              styleMode,
              `catalogue-${styleMode}.html`,
            ),
          )
          .isFile(),
        `Missing ${styleMode} catalogue build`,
      );
    }
    catalogueEvidence = {
      demos,
      modes,
      typecheck: "PASS",
      build: "PASS",
      browser: "NOT_RUN",
    };
    if (mountCatalogue) {
      catalogueEvidence.results = await verifyCatalogueBrowser(project, demos);
      catalogueEvidence.browser = "PASS";
    }
    fs.writeFileSync(
      path.join(project, "evidence/catalogue.json"),
      JSON.stringify(catalogueEvidence, null, 2) + "\n",
    );
    console.log(
      `Packed catalogue: ${demos.length} demos, both CSS builds; browser ${catalogueEvidence.browser}`,
    );
  }
  // The external application resolves ranges and runtime peers independently of
  // the workspace lock. Check its actual production closure, not test tooling.
  const installedPaths = execFileSync(
    "npm",
    ["ls", "--all", "--omit=dev", "--parseable"],
    { cwd: project, env, encoding: "utf8", maxBuffer: 16 * 1024 * 1024 },
  )
    .trim()
    .split(/\r?\n/);
  const licences = Object.create(null);
  const consumerRoot = fs.realpathSync(project);
  for (const value of installedPaths) {
    const directory = fs.realpathSync(value);
    if (directory === consumerRoot) continue;
    assert(
      directory.startsWith(path.join(consumerRoot, "node_modules") + path.sep),
      `External licence path: ${directory}`,
    );
    const installed = json(path.join(directory, "package.json"));
    const licence =
      typeof installed.license === "string" ? installed.license : "UNKNOWN";
    (licences[licence] ??= []).push({
      name: installed.name,
      version: installed.version,
    });
  }
  fs.writeFileSync(
    path.join(project, "evidence/production-licences.json"),
    JSON.stringify(licences, null, 2) + "\n",
  );
  validateLicences(
    licences,
    json(path.join(root, "release/dependency-licence-policy.json")),
  );
  run(["audit", "--omit=dev", "--audit-level=low", `--registry=${registry}`]);
  if (mode === "registry")
    run(["audit", "signatures", "--omit=dev", `--registry=${registry}`]);
  fs.writeFileSync(
    path.join(project, "evidence/result.json"),
    JSON.stringify(
      {
        status: "PASS",
        mode,
        releases,
        nativeCases: 10,
        typecheck: "PASS",
        build: "PASS",
        audit: "PASS",
        licencePolicy: "PASS",
        ...(mode === "registry"
          ? { signatures: "PASS" }
          : {
              catalogue: {
                demos: catalogueEvidence.demos.length,
                typecheck: "PASS",
                build: "PASS",
                browser: catalogueEvidence.browser,
              },
            }),
      },
      null,
      2,
    ) + "\n",
  );
  if (mode === "packed") readCandidate(directory); // ensure no bytes changed after testing
  // Only explicit release outputs are retained; ordinary checks leave no consumer evidence.
  const evidenceDestination =
    mode === "packed"
      ? candidateOutput
        ? path.join(directory, "consumer-evidence")
        : undefined
      : process.env.RELEASE_CONSUMER_EVIDENCE_DIR;
  if (evidenceDestination) {
    const output = path.resolve(evidenceDestination);
    const source = fs.realpathSync(root);
    assert(
      output !== source && !output.startsWith(source + path.sep),
      "Store evidence outside the source repository",
    );
    assert(!fs.existsSync(output), "Evidence directory must not already exist");
    fs.cpSync(path.join(project, "evidence"), output, { recursive: true });
    fs.copyFileSync(
      path.join(project, "package-lock.json"),
      path.join(output, "package-lock.json"),
    );
  }
  console.log(
    `${mode} consumer passed: five packages, ten native cases, installed checks, TypeScript, Vite build and production audit.`,
  );
} finally {
  fs.rmSync(temporary, { recursive: true, force: true, maxRetries: 3 });
}
