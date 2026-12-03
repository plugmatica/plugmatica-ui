import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";
import { collectCatalogue, root } from "../../.storybook/demo-catalogue.mjs";
import { prepareCatalogue, modes, themes } from "../catalogue/prepare.mjs";
import { validateCatalogueReport } from "../catalogue/browser.mjs";

test("packed catalogue copies the entire canonical demo roster without importing owner implementations", () => {
  const temporary = fs.mkdtempSync(
    path.join(os.tmpdir(), "ui-catalogue-test-"),
  );
  try {
    const expected = collectCatalogue().flatMap((group) => group.demos);
    const result = prepareCatalogue(temporary);
    assert.deepEqual(
      result,
      expected.map(({ id, source, exportName }) => ({
        id,
        source,
        exportName,
      })),
    );
    const entries = fs.readFileSync(
      path.join(temporary, "catalogue/entries.ts"),
      "utf8",
    );
    for (const demo of expected) {
      assert.deepEqual(
        fs.readFileSync(path.join(temporary, "catalogue/sources", demo.source)),
        fs.readFileSync(path.join(root, demo.source)),
      );
      assert(entries.includes(JSON.stringify(demo.id)));
      assert(entries.includes(`default: m.${demo.exportName}`));
    }
    const sourceFiles = fs
      .readdirSync(path.join(temporary, "catalogue/sources"), {
        recursive: true,
        withFileTypes: true,
      })
      .filter((entry) => entry.isFile());
    assert.equal(
      sourceFiles.length,
      expected.length + 1,
      "Unexpected copied owner implementation or missing demo fixture",
    );
    for (const mode of modes) {
      const file = fs.readFileSync(
        path.join(temporary, `catalogue/${mode}.tsx`),
        "utf8",
      );
      assert.match(file, new RegExp(`@plugmatica/ui-kit/${mode}\\.css`));
      assert.equal(
        (file.match(/@plugmatica\/ui-kit\/.*\.css/g) ?? []).length,
        1,
      );
      assert(file.includes("@plugmatica/graph/styles.css"));
    }
    const config = fs.readFileSync(
      path.join(temporary, "vite.catalogue.config.ts"),
      "utf8",
    );
    assert.doesNotMatch(config, /alias|dedupe|tailwind|workspace/);
    assert.match(config, /base: "\.\/"/);
    assert.match(config, /outDir: "catalogue-dist\/" \+ mode/);
  } finally {
    fs.rmSync(temporary, { recursive: true, force: true });
  }
});
test("browser evidence must include every demo, stylesheet and theme with no error", () => {
  const demos = [{ id: "one" }, { id: "two" }];
  const report = modes.flatMap((mode) =>
    themes.flatMap((theme) =>
      demos.map((demo) => ({ id: demo.id, mode, theme, errors: [] })),
    ),
  );
  validateCatalogueReport(report, demos);
  assert.throws(
    () => validateCatalogueReport(report.slice(1), demos),
    /Incomplete or duplicate/,
  );
  assert.throws(
    () => validateCatalogueReport([...report, report[0]], demos),
    /Incomplete or duplicate/,
  );
  assert.throws(
    () =>
      validateCatalogueReport(
        report.map((entry, i) =>
          i === 0 ? { ...entry, errors: ["Render failed"] } : entry,
        ),
        demos,
      ),
    /mounted catalogue cases failed/,
  );
  assert.throws(
    () =>
      validateCatalogueReport(
        report.map((entry, i) =>
          i === 0 ? { ...entry, errors: undefined } : entry,
        ),
        demos,
      ),
    /mounted catalogue cases failed/,
  );
});
