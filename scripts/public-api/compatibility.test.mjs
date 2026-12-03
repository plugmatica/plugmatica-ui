import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { test } from "node:test";
import { buildPublicApiSurface, surfaceDigest } from "./extractor.mjs";
import {
  affectedVersions,
  changeFingerprint,
  diffSurface,
  surfaceFromBaseline,
} from "./changes.mjs";
import { checkBaseline, verifyPublicApi } from "./verify.mjs";

const root = fileURLToPath(new URL("../../", import.meta.url));
const writeJson = (file, data) =>
  fs.writeFileSync(file, JSON.stringify(data, null, 2) + "\n");
function fixture(t) {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), "ui-api-"));
  t.after(() => fs.rmSync(base, { recursive: true, force: true }));
  const policy = {
    canonicalTypeScriptReexports: ["@test/foundation"],
    packages: {},
  };
  for (const [name, source] of [
    [
      "foundation",
      'declare const brand: unique symbol;\nexport type Key = string & { readonly [brand]: true };\nexport function identity(key: Key): Key { return key; }\nexport { GENERATED_VALUE } from "./generated/protocol";\n',
    ],
    [
      "consumer",
      'export * from "@test/foundation";\nexport type { Key as ExistingKey } from "@test/foundation";\n',
    ],
  ]) {
    const directory = path.join(base, "packages", name);
    fs.mkdirSync(path.join(directory, "src"), { recursive: true });
    fs.writeFileSync(path.join(directory, "src/index.ts"), source);
    writeJson(path.join(directory, "package.json"), {
      name: `@test/${name}`,
      version: "0.1.0",
    });
    policy.packages[`@test/${name}`] = {
      path: `packages/${name}`,
      apiEntryPoints: { ".": "src/index.ts" },
    };
  }
  fs.mkdirSync(path.join(base, "release"));
  const extract = () => {
    writeJson(path.join(base, "release/ui-package-policy.json"), policy);
    return buildPublicApiSurface(base);
  };
  const surface = extract();
  const baselinePath = path.join(base, "release/public-api-baseline.json");
  const approvalsPath = path.join(base, "release/api-change-approvals.json");
  writeJson(baselinePath, {
    ...surface,
    surfaceDigest: surfaceDigest(surface),
    acceptedChange: null,
  });
  writeJson(approvalsPath, { schemaVersion: 1, approvals: [] });
  return {
    base,
    policy,
    extract,
    surface,
    baselinePath,
    approvalsPath,
    foundation: path.join(base, "packages/foundation/src/index.ts"),
    consumer: path.join(base, "packages/consumer/src/index.ts"),
  };
}

test("all five real UI surfaces match the committed compatibility baseline", () => {
  const baseline = JSON.parse(
    fs.readFileSync(
      path.join(root, "release/public-api-baseline.json"),
      "utf8",
    ),
  );
  checkBaseline(baseline);
  const current = buildPublicApiSurface(root);
  assert.equal(Object.keys(current.npm).length, 5);
  assert.equal(
    Object.values(current.npm).reduce(
      (n, p) => n + Object.keys(p.entryPoints).length,
      0,
    ),
    8,
  );
  assert.deepEqual(diffSurface(surfaceFromBaseline(baseline), current), []);
});
test("canonical star and named reexports retain source signatures and fingerprints", (t) => {
  const { surface } = fixture(t);
  const original = surface.npm["@test/foundation"].entryPoints["."].symbols;
  const consumer = surface.npm["@test/consumer"].entryPoints["."].symbols;
  for (const name of ["Key", "identity"])
    assert.deepEqual(consumer[name], original[name]);
  assert.deepEqual(consumer.ExistingKey, original.Key);
  assert.equal(consumer["*:@test/foundation"], undefined);
});
test("unknown canonical owner fails closed", (t) => {
  const { policy, extract } = fixture(t);
  policy.canonicalTypeScriptReexports.push("@test/private");
  assert.throws(extract, /not a public library/);
});
test("missing canonical source fails closed", (t) => {
  const { foundation, extract } = fixture(t);
  fs.rmSync(foundation);
  assert.throws(extract, /source does not exist/);
});
test("unapproved packages and private subpaths are not traversed", (t) => {
  const { consumer, extract } = fixture(t);
  fs.writeFileSync(
    consumer,
    'export * from "@test/foundation/private";\nexport * from "@test/other";\n',
  );
  const symbols = extract().npm["@test/consumer"].entryPoints["."].symbols;
  for (const name of ["@test/foundation/private", "@test/other"])
    assert.equal(symbols[`*:${name}`].kind, "external-star");
});
test("canonical source path traversal is rejected", (t) => {
  const { policy, extract } = fixture(t);
  policy.packages["@test/foundation"].apiEntryPoints["."] =
    "../consumer/src/index.ts";
  assert.throws(extract, /escapes its package/);
});
test("build-local generated sources never redefine the compatibility surface", (t) => {
  const { base, extract, surface } = fixture(t);
  const dir = path.join(base, "packages/foundation/src/generated");
  fs.mkdirSync(dir);
  fs.writeFileSync(
    path.join(dir, "protocol.ts"),
    'export const GENERATED_VALUE = "generated" as const;\n',
  );
  assert.deepEqual(extract(), surface);
});
test("both additive and breaking changes require explicit matching review", (t) => {
  const { base, foundation, extract, surface, baselinePath, approvalsPath } =
    fixture(t);
  const bytes = fs.readFileSync(baselinePath);
  const original = fs.readFileSync(foundation, "utf8");
  fs.writeFileSync(foundation, original + "export type Added = boolean;\n");
  assert.throws(() => verifyPublicApi(base), /No matching approved API change/);
  assert.throws(
    () => verifyPublicApi(base, { update: true }),
    /No matching approved API change/,
  );
  fs.writeFileSync(
    foundation,
    original.replace("identity(key: Key): Key", "identity(key: Key): string"),
  );
  const current = extract(),
    changes = diffSurface(surface, current);
  assert(changes.some((c) => c.breaking));
  const approval = {
    id: "reviewed-change",
    status: "approved",
    fingerprint: changeFingerprint(changes),
    targetVersions: affectedVersions(changes, current),
    summary: "Signature review",
    releaseNote: "Return type changed",
    migrationNotes: ["Update callers"],
  };
  const record = (a) =>
    writeJson(approvalsPath, { schemaVersion: 1, approvals: [a] });
  for (const invalid of [
    { ...approval, status: "pending" },
    { ...approval, targetVersions: {} },
    { ...approval, fingerprint: "wrong" },
    { ...approval, migrationNotes: [] },
  ]) {
    record(invalid);
    assert.throws(
      () => verifyPublicApi(base, { update: true }),
      /No matching approved API change/,
    );
  }
  record(approval);
  assert.throws(() => verifyPublicApi(base), /stale baseline/);
  assert(fs.readFileSync(baselinePath).equals(bytes));
  verifyPublicApi(base, { update: true });
  verifyPublicApi(base);
});
test("baseline tampering is detected before extraction", (t) => {
  const { base, baselinePath } = fixture(t);
  const baseline = JSON.parse(fs.readFileSync(baselinePath, "utf8"));
  baseline.npm["@test/foundation"].version = "99.0.0";
  writeJson(baselinePath, baseline);
  assert.throws(() => verifyPublicApi(base), /digest mismatch/);
});
