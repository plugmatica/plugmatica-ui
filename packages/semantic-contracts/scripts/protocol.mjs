/** UI-owned artifact consumer. No Rust/SDK checkout, generator or npm dependency. */
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const sha256 = (bytes) =>
  crypto.createHash("sha256").update(bytes).digest("hex");
const digestPattern = /^[a-f0-9]{64}$/;
const packageRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
);

function exactKeys(value, keys, label) {
  if (
    !value ||
    typeof value !== "object" ||
    Array.isArray(value) ||
    Object.keys(value).sort().join("\0") !== [...keys].sort().join("\0")
  )
    throw new Error(`${label}: unexpected or missing fields.`);
}
function regularFile(file) {
  if (!fs.lstatSync(file).isFile())
    throw new Error(`Protocol input is not a regular file: ${file}`);
  return fs.readFileSync(file, "utf8");
}

export function verifyProtocolArtifact(artifactText, lockText) {
  const lock = JSON.parse(lockText);
  exactKeys(
    lock,
    ["schemaVersion", "artifact", "sha256", "sourceRevision", "metadataSha256"],
    "Protocol lock",
  );
  if (lock.schemaVersion !== 1 || lock.artifact !== "protocol-artifact.json")
    throw new Error("Unsupported protocol lock schema or artifact path.");
  if (!digestPattern.test(lock.sha256) || sha256(artifactText) !== lock.sha256)
    throw new Error("Protocol artifact checksum mismatch.");
  const artifact = JSON.parse(artifactText);
  exactKeys(
    artifact,
    ["schemaVersion", "source", "protocol", "metadataText", "projections"],
    "Protocol artifact",
  );
  if (artifact.schemaVersion !== 1)
    throw new Error("Unsupported protocol artifact schema.");
  exactKeys(
    artifact.source,
    [
      "revision",
      "revisionEvidence",
      "archiveSha256",
      "metadataPath",
      "metadataSha256",
    ],
    "Protocol provenance",
  );
  if (
    !/^[a-f0-9]{40}$/.test(artifact.source.revision) ||
    artifact.source.revision !== lock.sourceRevision
  )
    throw new Error("Protocol source revision mismatch.");
  if (
    !["git-commit", "archive-comment"].includes(
      artifact.source.revisionEvidence,
    )
  )
    throw new Error("Unsupported protocol provenance.");
  if (
    artifact.source.revisionEvidence === "archive-comment"
      ? !digestPattern.test(artifact.source.archiveSha256 ?? "")
      : artifact.source.archiveSha256 !== null
  )
    throw new Error("Invalid protocol archive provenance.");
  if (
    artifact.source.metadataPath !==
    "crates/plugin-manifest/protocol-metadata.json"
  )
    throw new Error("Unsupported canonical metadata path.");
  if (
    typeof artifact.metadataText !== "string" ||
    !digestPattern.test(lock.metadataSha256) ||
    artifact.source.metadataSha256 !== lock.metadataSha256 ||
    sha256(artifact.metadataText) !== lock.metadataSha256
  )
    throw new Error("Protocol metadata checksum mismatch.");
  const metadata = JSON.parse(artifact.metadataText);
  const versions = [
    "manifestVersion",
    "protocolVersion",
    "descriptorVersion",
    "invocationAbiVersion",
    "hostCallAbiVersion",
  ];
  exactKeys(artifact.protocol, versions, "Protocol versions");
  for (const key of versions) {
    const expected = key === "protocolVersion" ? "1.0" : 1;
    if (artifact.protocol[key] !== expected || metadata[key] !== expected)
      throw new Error(`Unsupported or mismatched ${key}.`);
  }
  for (const key of [
    "extensionKinds",
    "extensionSurfaces",
    "operationExtensionPhases",
  ]) {
    const values = metadata[key];
    if (
      !Array.isArray(values) ||
      !values.length ||
      values.some((value) => typeof value !== "string" || !value.trim()) ||
      new Set(values).size !== values.length
    )
      throw new Error(`Invalid semantic metadata: ${key}`);
  }
  exactKeys(artifact.projections, ["semantic", "core"], "Protocol projections");
  for (const [name, projection] of Object.entries(artifact.projections)) {
    exactKeys(projection, ["content", "sha256"], `${name} projection`);
    if (
      typeof projection.content !== "string" ||
      !projection.content.startsWith(
        "// GENERATED from canonical backend plugin protocol metadata. DO NOT EDIT.\n",
      ) ||
      !digestPattern.test(projection.sha256) ||
      sha256(projection.content) !== projection.sha256
    )
      throw new Error(`Protocol ${name} projection checksum mismatch.`);
  }
  return artifact;
}

export function readPinnedProtocol(
  contractsRoot = path.join(packageRoot, "contracts"),
) {
  return verifyProtocolArtifact(
    regularFile(path.join(contractsRoot, "protocol-artifact.json")),
    regularFile(path.join(contractsRoot, "protocol.lock.json")),
  );
}

export function materializeProtocol({
  check = false,
  destination = path.join(packageRoot, "src/generated/protocol.ts"),
  contractsRoot,
} = {}) {
  const artifact = readPinnedProtocol(contractsRoot);
  const content = artifact.projections.semantic.content;
  if (check) {
    if (
      !fs.existsSync(destination) ||
      fs.readFileSync(destination, "utf8") !== content
    )
      throw new Error(`Generated semantic projection is stale: ${destination}`);
  } else {
    fs.mkdirSync(path.dirname(destination), { recursive: true });
    fs.writeFileSync(destination, content);
  }
  return artifact;
}

export function main(argv = process.argv.slice(2)) {
  let check = false,
    dev = false,
    release = false,
    contractsRoot;
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--check") check = true;
    else if (arg === "--dev") dev = true;
    else if (arg === "--release") release = true;
    else if (arg === "--contracts") {
      const value = argv[++i];
      if (!value || value.startsWith("--"))
        throw new Error("--contracts requires a path.");
      contractsRoot = path.resolve(value);
    } else throw new Error(`Unknown option: ${arg}`);
  }
  if (release && (dev || contractsRoot))
    throw new Error("Release mode refuses development protocol overrides.");
  if (contractsRoot && !dev)
    throw new Error(
      "Protocol input override requires --dev; release builds use the committed lock.",
    );
  if (dev) console.error("DEVELOPMENT protocol input; not release evidence.");
  const artifact = readPinnedProtocol(contractsRoot);
  if (release && artifact.source.revisionEvidence !== "git-commit")
    throw new Error(
      "Release protocol input requires Git-commit provenance, not archive-comment evidence.",
    );
  materializeProtocol({ check, contractsRoot });
  console.log(
    `Semantic protocol ${check ? "verified" : "materialized"}: ${artifact.source.metadataSha256}`,
  );
}
if (
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
)
  main();
