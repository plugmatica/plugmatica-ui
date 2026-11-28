import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { readPinnedProtocol } from "../packages/semantic-contracts/scripts/protocol.mjs";

const repository = "https://github.com/plugmatica/plugmatica-sdk.git";
const contracts = fileURLToPath(new URL("../packages/semantic-contracts/contracts/", import.meta.url));
const artifact = readPinnedProtocol(contracts);
assert.equal(artifact.source.revisionEvidence, "git-commit", "Release requires SDK Git provenance");
const revision = artifact.source.revision;
const directory = fs.mkdtempSync(path.join(os.tmpdir(), "plugmatica-sdk-origin-"));
try {
  const checkout = path.join(directory, "sdk");
  fs.mkdirSync(checkout);
  const git = (...args) => execFileSync("git", ["-C", checkout, ...args], { encoding: "utf8", timeout: 120_000, env: { ...process.env, GIT_TERMINAL_PROMPT: "0" } });
  git("init", "--quiet");
  git("remote", "add", "origin", repository);
  git("fetch", "--quiet", "--depth=1", "--no-tags", "origin", revision);
  assert.equal(git("rev-parse", "FETCH_HEAD^{commit}").trim(), revision);
  // The release source is fetched from its canonical owner, never a sibling or a mutable tag.
  git("checkout", "--quiet", "--detach", "FETCH_HEAD");
  const backend = path.join(checkout, "backend/rust");
  assert.equal(fs.readFileSync(path.join(backend, artifact.source.metadataPath), "utf8"), artifact.metadataText, "SDK metadata differs from the UI pin");
  const generated = path.join(directory, "contracts");
  // Reproduce both projections with the producer at the exact pinned SDK revision.
  execFileSync(process.execPath, [path.join(backend, "scripts/export-protocol-artifact.mjs"), "--backend-root", backend, "--source-revision", revision, "--out", generated], { stdio: "inherit", cwd: checkout });
  for (const name of ["protocol-artifact.json", "protocol.lock.json"]) {
    assert(fs.readFileSync(path.join(contracts, name)).equals(fs.readFileSync(path.join(generated, name))), `SDK producer did not reproduce ${name}`);
  }
  console.log(`Verified SDK source and producer at ${revision}.`);
} finally {
  fs.rmSync(directory, { recursive: true, force: true });
}
