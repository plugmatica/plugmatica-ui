#!/usr/bin/env node
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildPublicApiSurface, surfaceDigest } from "./extractor.mjs";
import {
  affectedVersions,
  canonical,
  changeFingerprint,
  diffSurface,
  surfaceFromBaseline,
} from "./changes.mjs";

const root = fileURLToPath(new URL("../../", import.meta.url));
const readJson = (file) => JSON.parse(fs.readFileSync(file, "utf8"));
const present = (value) => typeof value === "string" && value.trim().length > 0;

/** An approval covers exactly one reviewed signature change and target version set. */
export function findApproval(approvals, fingerprint, targets, breaking) {
  assert.equal(approvals.schemaVersion, 1, "Unsupported API approval schema");
  assert(Array.isArray(approvals.approvals), "API approvals must be an array");
  const matches = approvals.approvals.filter((approval) => {
    if (approval.status !== "approved" || approval.fingerprint !== fingerprint)
      return false;
    if (
      JSON.stringify(canonical(approval.targetVersions ?? {})) !==
      JSON.stringify(canonical(targets))
    )
      return false;
    if (![approval.id, approval.summary, approval.releaseNote].every(present))
      return false;
    const notes = Array.isArray(approval.migrationNotes)
      ? approval.migrationNotes
      : [approval.migrationNotes];
    return !breaking || notes.some(present);
  });
  assert(matches.length <= 1, "Duplicate matching API approvals");
  return matches[0] ?? null;
}

export function checkBaseline(baseline) {
  assert.equal(baseline.schemaVersion, 2, "Unsupported API baseline schema");
  assert.equal(baseline.generator, "plugmatica-source-surface-v2");
  assert.deepEqual(
    baseline.crates,
    {},
    "UI baseline must not include Rust crates",
  );
  assert(
    baseline.npm && Object.keys(baseline.npm).length > 0,
    "Empty API baseline",
  );
  assert.equal(
    surfaceDigest(surfaceFromBaseline(baseline)),
    baseline.surfaceDigest,
    "API baseline digest mismatch",
  );
}

export function verifyPublicApi(base = root, { update = false } = {}) {
  const baselinePath = path.join(base, "release/public-api-baseline.json");
  const baseline = readJson(baselinePath);
  checkBaseline(baseline);
  const approvals = readJson(
    path.join(base, "release/api-change-approvals.json"),
  );
  assert.equal(approvals.schemaVersion, 1, "Unsupported API approval schema");
  assert(Array.isArray(approvals.approvals), "API approvals must be an array");
  const current = buildPublicApiSurface(base);
  const changes = diffSurface(surfaceFromBaseline(baseline), current);
  if (changes.length === 0) {
    const entries = Object.values(current.npm).flatMap((record) =>
      Object.values(record.entryPoints),
    );
    console.log(
      `Public API compatibility OK (${Object.keys(current.npm).length} npm packages, ${entries.length} entrypoints, ${entries.reduce((n, entry) => n + Object.keys(entry.symbols).length, 0)} symbols).`,
    );
    return;
  }
  const fingerprint = changeFingerprint(changes);
  const targets = affectedVersions(changes, current);
  const breaking = changes.some((change) => change.breaking);
  const approval = findApproval(approvals, fingerprint, targets, breaking);
  console.error(
    `Public API surface changed (${changes.length}; ${breaking ? "breaking review required" : "additive"}).`,
  );
  console.error(
    `Change fingerprint: ${fingerprint}\nTarget versions: ${JSON.stringify(targets)}`,
  );
  for (const change of changes.slice(0, 80))
    console.error(
      `  ${change.breaking ? "BREAKING" : "ADDITIVE"} ${change.change}: ${[change.artifact, change.entryPoint, change.symbol].filter(Boolean).join(" / ")}`,
    );
  assert(
    approval,
    "No matching approved API change. Record the reviewed fingerprint, exact targetVersions, summary, releaseNote and migrationNotes for breaking changes in release/api-change-approvals.json.",
  );
  assert(
    update,
    "Approved change has a stale baseline. Run pnpm api:baseline:update after review, then commit the approval and baseline.",
  );
  fs.writeFileSync(
    baselinePath,
    `${JSON.stringify({ schemaVersion: 2, generator: current.generator, surfaceDigest: surfaceDigest(current), acceptedChange: { id: approval.id, fingerprint, breaking }, npm: current.npm, crates: {} }, null, 2)}\n`,
  );
  console.log(`Updated API baseline using approved change '${approval.id}'.`);
}

if (
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  assert(
    process.argv.length === 2 ||
      (process.argv.length === 3 && process.argv[2] === "--update"),
    "Usage: node scripts/public-api/verify.mjs [--update]",
  );
  verifyPublicApi(root, { update: process.argv[2] === "--update" });
}
