import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
const ts = createRequire(import.meta.url)("typescript");
const source = readFileSync(
  new URL(
    "../../packages/ui-kit/src/components/navigation/pagination/paginationModel.ts",
    import.meta.url,
  ),
  "utf8",
);
const js = ts.transpileModule(source, {
  compilerOptions: {
    target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.ESNext,
  },
}).outputText;
const { normalizePagination, resolvePageSizeOptions } = await import(
  `data:text/javascript;base64,${Buffer.from(js).toString("base64")}`
);

test("pagination derives a safe 1-based page and clamps boundaries", () => {
  assert.deepEqual(normalizePagination(42, 99, 10), {
    safePageSize: 10,
    pageCount: 5,
    safePage: 5,
    known: true,
    canPrevious: true,
    canNext: false,
  });
  assert.equal(normalizePagination(42, Number.NaN, Number.NaN).safePage, 1);
  assert.equal(normalizePagination(42, 2.9, 10.8).safePageSize, 10);
  assert.equal(normalizePagination(42, 2.9, 10.8).safePage, 2);
  assert.equal(
    normalizePagination(Number.MAX_VALUE, 1, 1).pageCount,
    Number.MAX_SAFE_INTEGER,
  );
});

test("explicit page count supports empty, known and unknown server totals", () => {
  assert.deepEqual(normalizePagination(0, 4, 10, -1), {
    safePageSize: 10,
    pageCount: -1,
    safePage: 4,
    known: false,
    canPrevious: true,
    canNext: true,
  });
  assert.deepEqual(normalizePagination(500, 4, 10, 0), {
    safePageSize: 10,
    pageCount: 0,
    safePage: 0,
    known: true,
    canPrevious: false,
    canNext: false,
  });
  assert.deepEqual(normalizePagination(0, 1, 10, 3), {
    safePageSize: 10,
    pageCount: 3,
    safePage: 1,
    known: true,
    canPrevious: false,
    canNext: true,
  });
});

test("page-size choices retain the current custom value and discard invalid duplicates", () => {
  assert.deepEqual(resolvePageSizeOptions(5), [5, 10, 20, 30, 40, 50]);
  assert.deepEqual(
    resolvePageSizeOptions(10, [20, 20, 0, -1, NaN, 2.5]),
    [10, 20],
  );
  assert.deepEqual(resolvePageSizeOptions(7, []), [7]);
});
