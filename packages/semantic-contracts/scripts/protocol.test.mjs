import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { test } from "node:test";
import {
  materializeProtocol,
  readPinnedProtocol,
  verifyProtocolArtifact,
} from "./protocol.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const artifactText = fs.readFileSync(
  path.join(root, "contracts/protocol-artifact.json"),
  "utf8",
);
const lockText = fs.readFileSync(
  path.join(root, "contracts/protocol.lock.json"),
  "utf8",
);
const sha = (value) => crypto.createHash("sha256").update(value).digest("hex");
function temporary(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "protocol-consumer-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  return dir;
}
function changed(mutate) {
  const artifact = JSON.parse(artifactText),
    lock = JSON.parse(lockText);
  mutate(artifact, lock);
  const text = `${JSON.stringify(artifact, null, 2)}\n`;
  lock.sha256 = sha(text); // Exercise inner checks even after deliberately re-pinning outer bytes.
  return [text, JSON.stringify(lock)];
}

test("UI verifies its committed artifact without reading the SDK", () => {
  assert.deepEqual(
    readPinnedProtocol(),
    verifyProtocolArtifact(artifactText, lockText),
  );
});
test("UI rejects corrupt artifact bytes before parsing", () => {
  assert.throws(
    () => verifyProtocolArtifact(`${artifactText} `, lockText),
    /checksum/,
  );
});
for (const [name, mutate, diagnostic] of [
  [
    "unknown envelope schema",
    (artifact) => {
      artifact.schemaVersion = 2;
    },
    /schema/,
  ],
  [
    "unknown lock schema",
    (_artifact, lock) => {
      lock.schemaVersion = 2;
    },
    /schema/,
  ],
  [
    "artifact path traversal",
    (_artifact, lock) => {
      lock.artifact = "../protocol-artifact.json";
    },
    /path/,
  ],
  [
    "unknown envelope fields",
    (artifact) => {
      artifact.unrecognized = 1;
    },
    /fields/,
  ],
  [
    "unknown provenance",
    (artifact) => {
      artifact.source.revisionEvidence = "remote";
    },
    /provenance/,
  ],
  [
    "revision mismatch",
    (artifact) => {
      artifact.source.revision = "f".repeat(40);
    },
    /revision/,
  ],
  // Explicit provenance fixtures: these mutations must be invalid regardless
  // of whether the checked-in pin came from an archive or a Git commit.
  [
    "invalid archive provenance",
    (artifact) => {
      Object.assign(artifact.source, {
        revisionEvidence: "archive-comment",
        archiveSha256: null,
      });
    },
    /provenance/,
  ],
  [
    "malformed archive provenance digest",
    (artifact) => {
      Object.assign(artifact.source, {
        revisionEvidence: "archive-comment",
        archiveSha256: "not-a-digest",
      });
    },
    /provenance/,
  ],
  [
    "Git provenance with archive evidence",
    (artifact) => {
      Object.assign(artifact.source, {
        revisionEvidence: "git-commit",
        archiveSha256: "a".repeat(64),
      });
    },
    /provenance/,
  ],
  [
    "wrong metadata path",
    (artifact) => {
      artifact.source.metadataPath = "../metadata.json";
    },
    /path/,
  ],
  [
    "metadata checksum mismatch",
    (artifact) => {
      artifact.metadataText += " ";
    },
    /metadata checksum/,
  ],
  [
    "unknown protocol version",
    (artifact) => {
      artifact.protocol.protocolVersion = "2.0";
    },
    /protocolVersion/,
  ],
  [
    "projection content drift",
    (artifact) => {
      artifact.projections.semantic.content += " ";
    },
    /projection checksum/,
  ],
  [
    "missing projection",
    (artifact) => {
      delete artifact.projections.core;
    },
    /fields/,
  ],
])
  test(`UI rejects ${name}`, () =>
    assert.throws(
      () => verifyProtocolArtifact(...changed(mutate)),
      diagnostic,
    ));

// These are in-memory schema fixtures only, not evidence of a real source
// revision. Authentic provenance is established by the SDK producer.
for (const [revisionEvidence, archiveSha256] of [
  ["archive-comment", "a".repeat(64)],
  ["git-commit", null],
])
  test(`UI accepts valid ${revisionEvidence} provenance shape`, () => {
    const artifact = verifyProtocolArtifact(
      ...changed((value) => {
        Object.assign(value.source, { revisionEvidence, archiveSha256 });
      }),
    );
    assert.equal(artifact.source.revisionEvidence, revisionEvidence);
    assert.equal(artifact.source.archiveSha256, archiveSha256);
  });

test("UI rejects invalid semantic metadata even when metadata hashes are refreshed", () => {
  const inputs = changed((artifact, lock) => {
    const metadata = JSON.parse(artifact.metadataText);
    metadata.extensionKinds = ["ui", "ui"];
    artifact.metadataText = JSON.stringify(metadata);
    artifact.source.metadataSha256 = lock.metadataSha256 = sha(
      artifact.metadataText,
    );
  });
  assert.throws(
    () => verifyProtocolArtifact(...inputs),
    /Invalid semantic metadata/,
  );
});
test("UI check does not repair missing or stale generated output", (t) => {
  const destination = path.join(temporary(t), "generated/protocol.ts");
  assert.throws(
    () => materializeProtocol({ destination, check: true }),
    /stale/,
  );
  assert.equal(fs.existsSync(path.dirname(destination)), false);
  materializeProtocol({ destination });
  materializeProtocol({ destination, check: true });
  fs.appendFileSync(destination, "// drift\n");
  assert.throws(
    () => materializeProtocol({ destination, check: true }),
    /stale/,
  );
  assert.match(fs.readFileSync(destination, "utf8"), /drift/);
});
test("UI rejects symlinked artifact input", (t) => {
  const contractsRoot = temporary(t);
  fs.copyFileSync(
    path.join(root, "contracts/protocol.lock.json"),
    path.join(contractsRoot, "protocol.lock.json"),
  );
  fs.symlinkSync(
    path.join(root, "contracts/protocol-artifact.json"),
    path.join(contractsRoot, "protocol-artifact.json"),
  );
  assert.throws(() => readPinnedProtocol(contractsRoot), /regular file/);
});
test("UI source projection builds from only its own pinned files", (t) => {
  const isolated = temporary(t);
  fs.cpSync(path.join(root, "contracts"), path.join(isolated, "contracts"), {
    recursive: true,
  });
  fs.mkdirSync(path.join(isolated, "scripts"));
  fs.copyFileSync(
    path.join(root, "scripts/protocol.mjs"),
    path.join(isolated, "scripts/protocol.mjs"),
  );
  const run = (args) =>
    spawnSync(
      process.execPath,
      [path.join(isolated, "scripts/protocol.mjs"), ...args],
      {
        cwd: isolated,
        encoding: "utf8",
        env: { ...process.env, PATH: "", NODE_OPTIONS: "" },
      },
    );
  for (const args of [[], ["--check"]]) {
    const result = run(args);
    assert.equal(result.status, 0, result.stderr);
  }
  assert.equal(
    fs.readFileSync(path.join(isolated, "src/generated/protocol.ts"), "utf8"),
    readPinnedProtocol().projections.semantic.content,
  );
  for (const args of [
    ["--contracts", path.join(isolated, "contracts")],
    ["--release", "--dev"],
    ["--release", "--contracts", path.join(isolated, "contracts")],
    ["--unknown"],
  ]) {
    assert.notEqual(run(args).status, 0);
  }
  assert.equal(
    run(["--dev", "--contracts", path.join(isolated, "contracts"), "--check"])
      .status,
    0,
  );
  const release = run(["--release", "--check"]);
  if (readPinnedProtocol().source.revisionEvidence === "archive-comment") {
    assert.notEqual(release.status, 0);
    assert.match(release.stderr, /requires Git-commit provenance/);
  } else {
    assert.equal(release.status, 0, release.stderr);
  }
});
