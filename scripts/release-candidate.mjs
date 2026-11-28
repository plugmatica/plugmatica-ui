// Release-only package artifacts. Never publish or rebuild during preparation.
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { root, packageNames, verifyFileList, verifyMetadata } from "./verify-release-contents.mjs";
import { npmEnvironment } from "./npm-environment.mjs";
import { PACKAGES, validateReleaseInputs } from "../packages/ui-kit/scripts/release/standalone-fixture/acceptance.mjs";

const registry = "https://registry.npmjs.org/";
const readJson = file => JSON.parse(fs.readFileSync(file, "utf8"));
const writeJson = (file, value) => fs.writeFileSync(file, JSON.stringify(value, null, 2) + "\n");
export const archiveName = (name, version) => `${name.replace("@", "").replace("/", "-")}-${version}.tgz`;
export const integrityOf = file => `sha512-${createHash("sha512").update(fs.readFileSync(file)).digest("base64")}`;
export const digestOf = file => createHash("sha256").update(fs.readFileSync(file)).digest("hex");
const sourceManifest = name => readJson(path.join(root, "packages", name.slice("@plugmatica/".length), "package.json"));
const gitHead = () => execFileSync("git", ["rev-parse", "HEAD"], { cwd: root, encoding: "utf8" }).trim();

export function readCandidate(directory, expectedCommit, expectedDigest) {
  const file = path.join(directory, "candidate.json");
  assert(fs.lstatSync(file).isFile(), "Candidate manifest must be a regular file");
  if (expectedDigest !== undefined) assert.equal(digestOf(file), expectedDigest, "Candidate manifest digest mismatch");
  const candidate = readJson(file);
  assert.equal(candidate.schemaVersion, 1);
  assert(/^[a-f0-9]{40}$/.test(candidate.commit), "Invalid source commit");
  if (expectedCommit !== undefined) assert.equal(candidate.commit, expectedCommit, "Candidate commit mismatch");
  validateReleaseInputs(candidate.releases);
  for (const name of PACKAGES) {
    const release = candidate.releases[name];
    assert.equal(release.version, sourceManifest(name).version, `Source version mismatch: ${name}`);
    const archive = path.join(directory, archiveName(name, release.version));
    assert(fs.lstatSync(archive).isFile(), `Missing or linked archive: ${name}`);
    assert.equal(integrityOf(archive), release.integrity, `Archive integrity mismatch: ${name}`);
  }
  return candidate;
}

export function packCandidate(directory, commit = gitHead()) {
  verifyMetadata();
  assert(/^[a-f0-9]{40}$/.test(commit), "Expected a Git commit");
  fs.mkdirSync(directory, { recursive: true });
  directory = fs.realpathSync(directory);
  const source = fs.realpathSync(root);
  assert(directory !== source && !directory.startsWith(source + path.sep), "Pack outside the source repository");
  assert.equal(fs.readdirSync(directory).length, 0, "Candidate directory must be empty");
  const releases = {};
  for (const owner of packageNames) {
    const packageRoot = path.join(root, "packages", owner);
    const manifest = readJson(path.join(packageRoot, "package.json"));
    const result = JSON.parse(execFileSync("npm", ["pack", "--ignore-scripts", "--json", "--pack-destination", directory], { cwd: packageRoot, encoding: "utf8", env: npmEnvironment(), maxBuffer: 16 * 1024 * 1024 }));
    assert.equal(result.length, 1);
    const inventory = result[0];
    verifyFileList(packageRoot, manifest, inventory);
    const filename = archiveName(manifest.name, manifest.version);
    assert.equal(inventory.filename, filename);
    const integrity = integrityOf(path.join(directory, filename));
    assert.equal(inventory.integrity, integrity, `npm pack integrity mismatch: ${manifest.name}`);
    releases[manifest.name] = { version: manifest.version, integrity };
    console.log(`Packed ${manifest.name}@${manifest.version}: ${integrity}`);
  }
  writeJson(path.join(directory, "candidate.json"), { schemaVersion: 1, commit, releases });
  readCandidate(directory, commit);
  return directory;
}

// Only an explicit 404 means absence. Transport, permission and malformed
// responses fail closed rather than permitting an irreversible publication.
export async function registryState(name, fetcher = fetch) {
  const response = await fetcher(`${registry}${encodeURIComponent(name)}`, { headers: { accept: "application/json", "cache-control": "no-cache" }, signal: AbortSignal.timeout(30_000), redirect: "error" });
  if (response.status === 404) return null;
  assert(response.ok, `Registry returned ${response.status} for ${name}`);
  const value = await response.json();
  assert.equal(value.name, name, `Registry name mismatch: ${name}`);
  assert(value.versions && typeof value.versions === "object" && value["dist-tags"] && typeof value["dist-tags"] === "object", `Invalid registry metadata: ${name}`);
  return value;
}
export function publicationDisposition(state, name, release, resume) {
  const existing = state?.versions[release.version];
  if (!existing) return "publish";
  assert(resume && existing.dist?.integrity === release.integrity && state["dist-tags"].beta === release.version, `Version collision or unsafe resume: ${name}@${release.version}`);
  return "already-published";
}
export async function publicationPlan(releases, resume, fetcher = fetch) {
  validateReleaseInputs(releases);
  const plan = [];
  for (const name of PACKAGES) plan.push([name, publicationDisposition(await registryState(name, fetcher), name, releases[name], resume)]);
  return plan;
}
export async function assertPublished(name, release, fetcher = fetch) {
  const state = await registryState(name, fetcher);
  const dist = state?.versions[release.version]?.dist;
  assert.equal(dist?.integrity, release.integrity, `Published integrity mismatch: ${name}`);
  assert.equal(state["dist-tags"].beta, release.version, `Published beta tag mismatch: ${name}`);
  // npm audit signatures verifies the attestation cryptographically in the
  // independent post-publication consumer; absence must not count as a pass.
  assert(typeof dist.attestations?.provenance?.predicateType === "string" && dist.attestations.provenance.predicateType.length > 0, `Published provenance missing: ${name}`);
}

async function publishCandidate(directory) {
  assert.equal(process.env.GITHUB_ACTIONS, "true", "Publication is GitHub Actions only");
  assert.equal(process.env.GITHUB_EVENT_NAME, "workflow_dispatch");
  assert.equal(process.env.GITHUB_REPOSITORY, "plugmatica/plugmatica-ui");
  assert.equal(process.env.GITHUB_REF, "refs/heads/main");
  assert.equal(process.env.NPM_PUBLICATION_ENABLED, "true", "Protected environment must explicitly enable publishing");
  assert.equal(gitHead(), process.env.GITHUB_SHA);
  assert(/^[a-f0-9]{64}$/.test(process.env.CANDIDATE_DIGEST ?? ""), "Missing approved candidate digest");
  const { releases } = readCandidate(directory, process.env.GITHUB_SHA, process.env.CANDIDATE_DIGEST);
  const auth = process.env.RELEASE_AUTH;
  assert(["oidc", "bootstrap"].includes(auth), "Unknown publication authentication mode");
  if (auth === "bootstrap") assert(process.env.NODE_AUTH_TOKEN, "Missing approved bootstrap token");
  else assert(!process.env.NODE_AUTH_TOKEN && !process.env.NPM_TOKEN, "OIDC mode must not have an npm token");
  const npmVersion = execFileSync("npm", ["--version"], { encoding: "utf8" }).trim();
  const [major, minor, patch] = npmVersion.split(".").map(Number);
  assert(major > 11 || major === 11 && (minor > 5 || minor === 5 && patch >= 1), "Trusted publication requires npm >= 11.5.1");
  // All collisions are checked before the first write. Failed-job reruns may
  // resume only byte-identical packages already tagged beta, from this run.
  const resume = Number(process.env.GITHUB_RUN_ATTEMPT) > 1;
  const plan = await publicationPlan(releases, resume);
  const config = fs.mkdtempSync(path.join(os.tmpdir(), "plugmatica-publish-config-"));
  const env = npmEnvironment();
  // In OIDC mode use a genuinely token-free config. The token placeholder is
  // written only for explicit first-publication bootstrap; no token value is
  // written to disk. Never inherit ambient npm configuration or overrides.
  for (const key of Object.keys(env)) if (/^npm_config_/i.test(key)) delete env[key];
  env.npm_config_userconfig = path.join(config, "user.npmrc");
  env.npm_config_globalconfig = path.join(config, "global.npmrc");
  fs.writeFileSync(env.npm_config_userconfig, `registry=${registry}\n${auth === "bootstrap" ? "//registry.npmjs.org/:_authToken=${NODE_AUTH_TOKEN}\n" : ""}`, { mode: 0o600 });
  fs.writeFileSync(env.npm_config_globalconfig, "", { mode: 0o600 });
  try {
    for (const [name, action] of plan) {
      const release = releases[name];
      if (action === "publish") {
        execFileSync("npm", ["publish", path.join(directory, archiveName(name, release.version)), "--ignore-scripts", "--access=public", "--tag=beta", "--provenance", `--registry=${registry}`], { cwd: directory, env, stdio: "inherit" });
      } else console.log(`Already published identical artifact: ${name}@${release.version}`);
      // The registry can lag briefly after publication. Retry reads, never writes.
      for (let attempt = 0; ; attempt++) {
        try { await assertPublished(name, release); break; }
        catch (error) { if (attempt === 5) throw error; await new Promise(resolve => setTimeout(resolve, 2000 * (attempt + 1))); }
      }
    }
  } finally { fs.rmSync(config, { recursive: true, force: true }); }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [mode, ...args] = process.argv.slice(2);
  assert(["pack", "publish"].includes(mode) && args.length <= 1, "Usage: release-candidate.mjs pack [outside-directory] | publish directory");
  if (mode === "pack") {
    const directory = path.resolve(args[0] ?? fs.mkdtempSync(path.join(os.tmpdir(), "plugmatica-candidate-")));
    console.log(`Candidate: ${packCandidate(directory)}`);
  } else {
    assert.equal(args.length, 1, "Candidate directory required");
    await publishCandidate(path.resolve(args[0]));
  }
}
