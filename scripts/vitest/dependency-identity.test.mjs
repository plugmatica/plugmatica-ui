import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { auditDependencyIdentity } from "./dependency-identity.mjs";

function fixture() {
  const directory = fs.mkdtempSync(
    path.join(os.tmpdir(), "plugmatica-frontend-identity-"),
  );
  const ownerNames = ["packages/ui-kit", "packages/graph"];
  const stores = new Map();
  function store(name, rhfVersion = "7.77.0") {
    const dir = path.join(directory, "stores", name, "node_modules");
    for (const [pkg, version] of [
      ["react", "19.2.7"],
      ["react-dom", "19.2.7"],
      ["react-hook-form", rhfVersion],
      ["@testing-library/react", "16.3.2"],
    ]) {
      const dest = path.join(dir, pkg);
      fs.mkdirSync(dest, { recursive: true });
      fs.writeFileSync(
        path.join(dest, "package.json"),
        JSON.stringify({ name: pkg, version, main: "index.js" }),
      );
      fs.writeFileSync(path.join(dest, "index.js"), "module.exports = {};\n");
      if (pkg === "react-dom")
        fs.writeFileSync(
          path.join(dest, "client.js"),
          "module.exports = {};\n",
        );
    }
    stores.set(name, dir);
    return dir;
  }
  function owner(name, storeName) {
    const dir = path.join(directory, name);
    fs.mkdirSync(path.join(dir, "node_modules"), { recursive: true });
    fs.writeFileSync(
      path.join(dir, "package.json"),
      JSON.stringify({
        name,
        dependencies: {
          react: "^19.0.0",
          "react-dom": "^19.0.0",
          "react-hook-form": "^7.71.1",
        },
        devDependencies: { "@testing-library/react": "^16.0.0" },
      }),
    );
    for (const pkg of [
      "react",
      "react-dom",
      "react-hook-form",
      "@testing-library/react",
    ]) {
      const from = path.join(stores.get(storeName), pkg);
      const to = path.join(dir, "node_modules", pkg);
      fs.mkdirSync(path.dirname(to), { recursive: true });
      fs.symlinkSync(from, to, "dir");
    }
  }
  return {
    directory,
    ownerNames,
    store,
    owner,
    cleanup: () => fs.rmSync(directory, { recursive: true, force: true }),
  };
}

test("same physical React, renderer and form package across owners passes", () => {
  const f = fixture();
  try {
    f.store("root");
    f.owner(f.ownerNames[0], "root");
    f.owner(f.ownerNames[1], "root");
    const result = auditDependencyIdentity(f.directory, f.ownerNames);
    assert.deepEqual(result.issues, []);
    assert.equal(result.observations.length, 2);
  } finally {
    f.cleanup();
  }
});

test("split package installs fail even with compatible semver ranges", () => {
  const f = fixture();
  try {
    f.store("root", "7.77.0");
    f.store("oss", "7.78.0");
    f.owner(f.ownerNames[0], "oss");
    f.owner(f.ownerNames[1], "root");
    const result = auditDependencyIdentity(f.directory, f.ownerNames);
    assert.ok(
      result.issues.some((issue) =>
        issue.includes("react is installed from 2"),
      ),
    );
    assert.ok(
      result.issues.some((issue) =>
        issue.includes("react-hook-form is installed from 2"),
      ),
    );
    assert.equal(
      result.observations[0].packages["react-hook-form"].version,
      "7.78.0",
    );
    assert.equal(
      result.observations[1].packages["react-hook-form"].version,
      "7.77.0",
    );
  } finally {
    f.cleanup();
  }
});

test("missing declared dependency is a failure rather than a pass", () => {
  const f = fixture();
  try {
    f.store("root");
    f.owner(f.ownerNames[0], "root");
    f.owner(f.ownerNames[1], "root");
    fs.rmSync(
      path.join(f.directory, f.ownerNames[1], "node_modules/react-hook-form"),
    );
    const result = auditDependencyIdentity(f.directory, f.ownerNames);
    assert.ok(
      result.issues.some((issue) =>
        issue.includes("cannot resolve declared react-hook-form"),
      ),
    );
  } finally {
    f.cleanup();
  }
});

test("same-version React installed twice still violates the physical singleton", () => {
  const f = fixture();
  try {
    f.store("root", "7.77.0");
    f.store("oss", "7.77.0");
    f.owner(f.ownerNames[0], "oss");
    f.owner(f.ownerNames[1], "root");
    const result = auditDependencyIdentity(f.directory, f.ownerNames);
    assert.ok(
      result.issues.some((issue) =>
        issue.includes("react is installed from 2 physical package roots"),
      ),
    );
    assert.ok(
      result.issues.some((issue) =>
        issue.includes(
          "react-hook-form is installed from 2 physical package roots",
        ),
      ),
    );
  } finally {
    f.cleanup();
  }
});

test("component React must match Testing Library renderer React within an owner", () => {
  const f = fixture();
  try {
    f.store("root");
    f.store("other");
    f.owner(f.ownerNames[0], "root");
    const nodeModules = path.join(f.directory, f.ownerNames[0], "node_modules");
    fs.rmSync(path.join(nodeModules, "react"));
    fs.symlinkSync(
      path.join(f.directory, "stores", "other", "node_modules", "react"),
      path.join(nodeModules, "react"),
      "dir",
    );
    const result = auditDependencyIdentity(f.directory, [f.ownerNames[0]]);
    assert.ok(
      result.issues.some((issue) =>
        issue.includes(
          "component React and Testing Library renderer React differ",
        ),
      ),
    );
  } finally {
    f.cleanup();
  }
});
