import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { npmEnvironment } from "./npm-environment.mjs";
import { test } from "node:test";
import { execFileSync } from "node:child_process";
import {
  archiveName,
  integrityOf,
  digestOf,
  readCandidate,
  publicationPlan,
  executePublicationPlan,
  assertPublished,
  waitForPublished,
  registryState,
} from "./release-candidate.mjs";
import { validateLicences } from "./verify-security.mjs";
import {
  PACKAGES,
  validateRegistryLock,
} from "../packages/ui-kit/scripts/release/standalone-fixture/acceptance.mjs";

const integrity = `sha512-${Buffer.alloc(64, 3).toString("base64")}`;
const releases = Object.fromEntries(
  PACKAGES.map((name) => [name, { version: "0.1.0", integrity }]),
);
const fixture = () => ({
  lockfileVersion: 3,
  packages: {
    "": {
      dependencies: Object.fromEntries(
        PACKAGES.map((name) => [
          name,
          `file:artifacts/${archiveName(name, releases[name].version)}`,
        ]),
      ),
    },
    ...Object.fromEntries(
      PACKAGES.map((name) => [
        `node_modules/${name}`,
        {
          version: releases[name].version,
          integrity,
          resolved: `file:artifacts/${archiveName(name, releases[name].version)}`,
        },
      ]),
    ),
    "node_modules/react": {
      version: "19.0.0",
      integrity,
      resolved: "https://registry.npmjs.org/react/-/react-19.0.0.tgz",
    },
  },
});
test("packed acceptance checks exact archive paths and byte integrity without weakening registry acceptance", () => {
  validateRegistryLock(fixture(), releases, "packed");
  assert.throws(() => validateRegistryLock(fixture(), releases));
  for (const change of [
    (x) => (x.packages[`node_modules/${PACKAGES[0]}`].link = true),
    (x) =>
      (x.packages[`node_modules/${PACKAGES[0]}`].resolved =
        "file:../outside.tgz"),
    (x) =>
      (x.packages[`node_modules/${PACKAGES[0]}`].resolved =
        "https://registry.npmjs.org/other.tgz"),
    (x) =>
      (x.packages[`node_modules/${PACKAGES[0]}`].integrity =
        `sha512-${Buffer.alloc(64, 4).toString("base64")}`),
    (x) =>
      (x.packages["node_modules/react"].resolved = "file:artifacts/react.tgz"),
    (x) =>
      (x.packages[`node_modules/${PACKAGES[1]}/node_modules/${PACKAGES[0]}`] = {
        ...x.packages[`node_modules/${PACKAGES[0]}`],
      }),
  ]) {
    const lock = fixture();
    change(lock);
    assert.throws(() => validateRegistryLock(lock, releases, "packed"));
  }
});
test("real npm pack and offline tarball install resolve the expected local dependency and peer", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "ui-packed-lock-"));
  try {
    const consumer = path.join(dir, "consumer");
    const artifacts = path.join(consumer, "artifacts");
    fs.mkdirSync(artifacts, { recursive: true });
    const localReleases = {};
    for (const name of PACKAGES) {
      const source = path.join(dir, name.split("/")[1]);
      fs.mkdirSync(source);
      const manifest = {
        name,
        version: "0.1.0",
        ...(name === PACKAGES[2]
          ? {
              dependencies: { [PACKAGES[0]]: "^0.1.0" },
              peerDependencies: { [PACKAGES[1]]: "^0.1.0" },
            }
          : {}),
      };
      fs.writeFileSync(
        path.join(source, "package.json"),
        JSON.stringify(manifest),
      );
      const [packed] = JSON.parse(
        execFileSync(
          "npm",
          [
            "pack",
            "--ignore-scripts",
            "--json",
            "--pack-destination",
            artifacts,
          ],
          { cwd: source, encoding: "utf8", env: npmEnvironment() },
        ),
      );
      localReleases[name] = {
        version: manifest.version,
        integrity: packed.integrity,
      };
      assert.equal(
        integrityOf(path.join(artifacts, packed.filename)),
        packed.integrity,
      );
    }
    fs.writeFileSync(
      path.join(consumer, "package.json"),
      JSON.stringify({
        name: "offline-consumer",
        version: "0.0.0",
        private: true,
        dependencies: Object.fromEntries(
          PACKAGES.map((name) => [
            name,
            `file:artifacts/${archiveName(name, "0.1.0")}`,
          ]),
        ),
      }),
    );
    execFileSync(
      "npm",
      [
        "install",
        "--offline",
        "--strict-peer-deps",
        "--ignore-scripts",
        "--no-audit",
        "--no-fund",
      ],
      { cwd: consumer, stdio: "pipe", env: npmEnvironment() },
    );
    validateRegistryLock(
      JSON.parse(
        fs.readFileSync(path.join(consumer, "package-lock.json"), "utf8"),
      ),
      localReleases,
      "packed",
    );
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
test("candidate manifest binds all archives to approved commit, version and digest", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "ui-candidate-test-"));
  try {
    const commit = "a".repeat(40);
    const localReleases = {};
    for (const name of PACKAGES) {
      const version = JSON.parse(
        fs.readFileSync(
          new URL(
            `../packages/${name.split("/")[1]}/package.json`,
            import.meta.url,
          ),
          "utf8",
        ),
      ).version;
      const file = path.join(dir, archiveName(name, version));
      fs.writeFileSync(file, name);
      localReleases[name] = { version, integrity: integrityOf(file) };
    }
    const manifest = path.join(dir, "candidate.json");
    fs.writeFileSync(
      manifest,
      JSON.stringify({ schemaVersion: 1, commit, releases: localReleases }),
    );
    const digest = digestOf(manifest);
    assert.deepEqual(
      readCandidate(dir, commit, digest).releases,
      localReleases,
    );
    assert.throws(
      () => readCandidate(dir, "b".repeat(40), digest),
      /commit mismatch/,
    );
    assert.throws(
      () => readCandidate(dir, commit, "b".repeat(64)),
      /digest mismatch/,
    );
    fs.appendFileSync(
      path.join(
        dir,
        archiveName(PACKAGES[0], localReleases[PACKAGES[0]].version),
      ),
      "tampered",
    );
    assert.throws(
      () => readCandidate(dir, commit, digest),
      /Archive integrity mismatch/,
    );
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
const mockState = (name, release, tag = release.version) => ({
  name,
  versions: { [release.version]: { dist: { integrity: release.integrity } } },
  "dist-tags": { beta: tag },
});
const response = (value) => ({
  status: value ? 200 : 404,
  ok: Boolean(value),
  json: async () => value,
});
test("registry preflight fails on collisions and network failures, resumes only identical beta bytes", async () => {
  const missing = async () => response(null);
  assert.deepEqual(
    await publicationPlan(releases, false, missing),
    PACKAGES.map((name) => [name, "publish"]),
  );
  const state = mockState(PACKAGES[0], releases[PACKAGES[0]]);
  const existing = async (url) =>
    response(
      decodeURIComponent(url.split("/").at(-1)) === PACKAGES[0] ? state : null,
    );
  await assert.rejects(
    assertPublished(PACKAGES[0], releases[PACKAGES[0]], existing),
    /provenance missing/,
  );
  state.versions["0.1.0"].dist.attestations = {
    provenance: { predicateType: "https://slsa.dev/provenance/v1" },
  };
  await assertPublished(PACKAGES[0], releases[PACKAGES[0]], existing);
  await assert.rejects(publicationPlan(releases, false, existing), /collision/);
  assert.equal(
    (await publicationPlan(releases, true, existing))[0][1],
    "already-published",
  );
  state.versions["0.1.0"].dist.integrity = "different";
  await assert.rejects(publicationPlan(releases, true, existing), /collision/);
  await assert.rejects(
    assertPublished(PACKAGES[0], releases[PACKAGES[0]], existing),
    /integrity mismatch/,
  );
  state.versions["0.1.0"].dist.integrity = integrity;
  state["dist-tags"].beta = "0.2.0";
  await assert.rejects(publicationPlan(releases, true, existing), /collision/);
  await assert.rejects(
    registryState(PACKAGES[0], async () => ({ status: 503, ok: false })),
    /503/,
  );
  await assert.rejects(
    registryState(PACKAGES[0], async () => {
      throw Error("offline");
    }),
    /offline/,
  );
});
const publishedState = (name) => {
  const state = mockState(name, releases[name]);
  state.versions[releases[name].version].dist.attestations = {
    provenance: { predicateType: "https://slsa.dev/provenance/v1" },
  };
  return state;
};
const requestedName = (url) => decodeURIComponent(url.split("/").at(-1));
function fakeClock() {
  let elapsed = 0;
  return {
    now: () => elapsed,
    wait: async (ms) => {
      elapsed += ms;
    },
  };
}
test("publication performs all preflight reads first and writes remaining packages in order without registry polling", async () => {
  const calls = [];
  const fetcher = async (url) => {
    const name = requestedName(url);
    calls.push(`read:${name}`);
    return response(
      name === PACKAGES[0] || name === PACKAGES[1]
        ? publishedState(name)
        : null,
    );
  };
  const plan = await publicationPlan(releases, true, fetcher);
  executePublicationPlan(plan, releases, (name, release) => {
    assert.equal(release, releases[name]);
    calls.push(`write:${name}`);
  });
  assert.deepEqual(calls, [
    ...PACKAGES.map((name) => `read:${name}`),
    ...PACKAGES.slice(2).map((name) => `write:${name}`),
  ]);
});
test("publication never retries a failed write or advances past it", async () => {
  const plan = await publicationPlan(releases, false, async () =>
    response(null),
  );
  const writes = [];
  assert.throws(
    () =>
      executePublicationPlan(plan, releases, (name) => {
        writes.push(name);
        if (name === PACKAGES[1]) throw new Error("npm publish failed");
      }),
    /npm publish failed/,
  );
  assert.deepEqual(writes, PACKAGES.slice(0, 2));
});
test("final acceptance waits for package, version, integrity, tag and provenance visibility beyond 30 seconds", async () => {
  const clock = fakeClock();
  const counts = new Map();
  await waitForPublished(releases, {
    ...clock,
    fetcher: async (url) => {
      const name = requestedName(url);
      counts.set(name, (counts.get(name) ?? 0) + 1);
      const elapsed = clock.now();
      const state = publishedState(name);
      if (name === PACKAGES[1]) {
        if (elapsed < 10_000) return response(null);
        if (elapsed < 20_000) delete state.versions[releases[name].version];
        else if (elapsed < 30_000)
          delete state.versions[releases[name].version].dist.integrity;
        else if (elapsed < 40_000) state["dist-tags"].beta = "0.0.9";
        else if (elapsed < 50_000)
          delete state.versions[releases[name].version].dist.attestations;
      }
      return response(state);
    },
  });
  assert.equal(clock.now(), 50_000);
  for (const name of PACKAGES)
    assert.equal(counts.get(name), name === PACKAGES[1] ? 6 : 1);
});
test("final acceptance retries transient reads but preflight still fails closed", async () => {
  const clock = fakeClock();
  const fetcher = async (url) => {
    const name = requestedName(url);
    if (name === PACKAGES[0]) {
      if (clock.now() < 10_000) throw new TypeError("fetch failed");
      if (clock.now() < 20_000) return { status: 429, ok: false };
      if (clock.now() < 30_000) return { status: 503, ok: false };
      if (clock.now() < 40_000)
        return {
          status: 200,
          ok: true,
          json: async () => {
            throw new DOMException("body timeout", "TimeoutError");
          },
        };
    }
    return response(publishedState(name));
  };
  await assert.rejects(
    publicationPlan(releases, true, fetcher),
    /temporarily unavailable/,
  );
  await waitForPublished(releases, { ...clock, fetcher });
  assert.equal(clock.now(), 40_000);
});
test("final acceptance rejects a real checksum conflict, permission error or malformed metadata immediately", async () => {
  for (const [fetcher, reason] of [
    [
      async (url) => {
        const state = publishedState(requestedName(url));
        state.versions["0.1.0"].dist.integrity = "conflicting";
        return response(state);
      },
      /integrity mismatch/,
    ],
    [async () => ({ status: 403, ok: false }), /403/],
    [
      async (url) =>
        response({ name: requestedName(url), versions: [], "dist-tags": {} }),
      /Invalid registry metadata/,
    ],
    [
      async () => ({
        status: 200,
        ok: true,
        json: async () => {
          throw new SyntaxError("invalid JSON");
        },
      }),
      /invalid JSON/,
    ],
  ]) {
    const clock = fakeClock();
    await assert.rejects(
      waitForPublished(releases, { ...clock, fetcher }),
      reason,
    );
    assert.equal(clock.now(), 0);
  }
});
test("final acceptance uses one bounded deadline for the entire release and reports pending packages", async () => {
  const clock = fakeClock();
  await assert.rejects(
    waitForPublished(releases, {
      ...clock,
      timeoutMs: 25_000,
      fetcher: async (url) =>
        requestedName(url) === PACKAGES[0]
          ? response(publishedState(PACKAGES[0]))
          : response(null),
    }),
    (error) =>
      /Registry acceptance timed out; publication is not retried/.test(
        error.message,
      ) &&
      PACKAGES.slice(1).every((name) => error.message.includes(name)) &&
      !error.message.includes(PACKAGES[0]),
  );
  assert.equal(clock.now(), 25_000);
});
test("licence policy fails closed on unknown, copyleft or malformed inventory", () => {
  const policy = { schemaVersion: 1, allowedLicences: ["MIT", "Apache-2.0"] };
  validateLicences(
    { MIT: [{ name: "a" }], "Apache-2.0": [{ name: "b" }] },
    policy,
  );
  validateLicences({}, policy, { emptyAllowed: true });
  for (const inventory of [
    {},
    { UNKNOWN: [{ name: "a" }] },
    { "GPL-3.0-only": [{ name: "a" }] },
    { MIT: [] },
    { MIT: [{}] },
    [],
  ])
    assert.throws(() => validateLicences(inventory, policy));
});
test("publication command fails outside the controlled CI environment before any registry access", () => {
  assert.throws(
    () =>
      execFileSync(
        process.execPath,
        [
          new URL("./release-candidate.mjs", import.meta.url).pathname,
          "publish",
          os.tmpdir(),
        ],
        { env: { ...process.env, GITHUB_ACTIONS: "false" }, stdio: "pipe" },
      ),
    /GitHub Actions only/,
  );
});

test("consumer runner removes its temporary tree when npm or git cannot start", async () => {
  const { fileURLToPath } = await import("node:url");
  const dir = fs.mkdtempSync(
    path.join(os.tmpdir(), "ui-consumer-cleanup-test-"),
  );
  try {
    const env = {
      ...process.env,
      TMPDIR: dir,
      TMP: dir,
      TEMP: dir,
      PATH: path.join(dir, "missing-tools"),
      NODE_OPTIONS: "",
    };
    delete env.RELEASE_CANDIDATE_DIR;
    delete env.RELEASE_CONSUMER_EVIDENCE_DIR;
    const runner = fileURLToPath(
      new URL("./verify-registry-consumer.mjs", import.meta.url),
    );
    for (const args of [[], ["--packed"]]) {
      assert.throws(
        () =>
          execFileSync(process.execPath, [runner, ...args], {
            env,
            stdio: "pipe",
          }),
        (error) =>
          /spawnSync (npm|git) ENOENT/.test(error.stderr?.toString() ?? ""),
      );
      assert.deepEqual(
        fs.readdirSync(dir),
        [],
        "Failed acceptance left temporary files behind",
      );
    }
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
