import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { test } from "node:test";
import { auditPackageSource, literalImports } from "./source-policy.mjs";

const actual = path.resolve(fileURLToPath(new URL("../../", import.meta.url)));
const modular = ["core", "charts", "components", "renderers"]
  .map((name) => `import {} from "echarts/${name}";`)
  .join("\n");
function fixture(run) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "pm-dataviz-policy-"));
  const packageRoot = path.join(root, "data-viz");
  const write = (relative, content) => {
    const file = path.join(packageRoot, relative);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, content);
  };
  try {
    write("package.json", JSON.stringify({ name: "@plugmatica/data-viz" }));
    write("src/internal/engine.ts", modular);
    write(
      "scripts/release/source-policy.mjs",
      fs.readFileSync(new URL("./source-policy.mjs", import.meta.url)),
    );
    const cli = (args = []) =>
      spawnSync(
        process.execPath,
        [path.join(packageRoot, "scripts/release/source-policy.mjs"), ...args],
        { cwd: root, encoding: "utf8", timeout: 15_000 },
      );
    return run({ packageRoot, write, cli });
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
}

test("Data Viz actual package uses the private modular engine boundary", () => {
  const result = auditPackageSource(actual);
  assert.deepEqual(result.issues, []);
  assert.equal(result.status, "PASS");
  assert(result.sources > 0);
});

test("owner CLI runs in an isolated checkout and never claims built or downstream acceptance", () =>
  fixture(({ packageRoot, cli }) => {
    fs.rmSync(path.join(packageRoot, "src"), { recursive: true });
    fs.cpSync(path.join(actual, "src"), path.join(packageRoot, "src"), {
      recursive: true,
    });
    const result = cli();
    assert.equal(result.status, 0, result.stderr);
    assert.match(result.stdout, /Built and downstream checks NOT_RUN/);
    for (const args of [["--scope", "integration"], ["--built"], ["--unknown"]])
      assert.notEqual(cli(args).status, 0);
  }));

test("package source requires its canonical engine and forbids full engine imports", () =>
  fixture(({ packageRoot, write, cli }) => {
    write("src/internal/engine.ts", modular + '\nimport "echarts";');
    assert.match(
      auditPackageSource(packageRoot).issues.join("\n"),
      /full ECharts/,
    );
    const failed = cli();
    assert.notEqual(failed.status, 0);
    assert.match(failed.stderr, /engine boundary failed/);
    fs.rmSync(path.join(packageRoot, "src/internal/engine.ts"));
    assert.throws(
      () => auditPackageSource(packageRoot),
      /engine.ts is missing/,
    );
  }));

test("package source requires all four modular ECharts imports", () =>
  fixture(({ packageRoot, write }) => {
    write("src/internal/engine.ts", 'import {} from "echarts/core";');
    const result = auditPackageSource(packageRoot);
    assert.equal(result.status, "FAIL");
    assert.equal(result.issues.length, 3);
  }));

for (const [name, source] of [
  ["static", 'import { init } from "echarts/core";'],
  ["side effect", 'import "echarts";'],
  ["re-export", 'export * from "echarts/core";'],
  ["dynamic", 'const renderer = import("echarts/charts");'],
  ["require", 'const renderer = require("zrender");'],
  ["type query", 'type T = import("echarts/core").T;'],
  [
    "escaped or template literal",
    'const renderer = import(`echarts/core`); import { init } from "echarts\\u002fcore";',
  ],
])
  test(`package source rejects ${name} engine imports outside engine.ts`, () =>
    fixture(({ packageRoot, write }) => {
      write("src/leak.ts", source);
      assert.match(
        auditPackageSource(packageRoot).issues.join("\n"),
        /leak.ts imports the private engine/,
      );
    }));

test("source policy rejects symlink escapes", () =>
  fixture(({ packageRoot }) => {
    fs.symlinkSync(
      path.join(packageRoot, "src/internal/engine.ts"),
      path.join(packageRoot, "src/leak.ts"),
    );
    assert.throws(() => auditPackageSource(packageRoot), /symlink/);
  }));

test("literal scanner ignores comments and documentation strings but retains type imports", () => {
  assert.deepEqual(
    literalImports(
      '// import "echarts";\n/* export * from "zrender"; */\nimport type { X } from "pkg"; type Y = import("types").Y;',
    ).map((value) => value.specifier),
    ["pkg", "types"],
  );
  assert.deepEqual(
    literalImports(
      `const example = 'import "echarts"'; const other = "require('zrender')"; const template = \`import "echarts/core"\`;`,
    ),
    [],
  );
});

test("literal scanner resolves escaped module separators and no-substitution template imports", () => {
  assert.deepEqual(
    literalImports(
      String.raw`import { init } from "echarts\u002fcore"; const z = require("zrender\x2flib"); const charts = import(\`echarts/charts\`);`.replaceAll(
        "\\`",
        "`",
      ),
    ).map((value) => value.specifier),
    ["echarts/core", "zrender/lib", "echarts/charts"],
  );
});
