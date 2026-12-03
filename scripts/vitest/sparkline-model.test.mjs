import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
const ts = createRequire(import.meta.url)("typescript");
async function load(relative) {
  const source = readFileSync(new URL(relative, import.meta.url), "utf8");
  const js = ts.transpileModule(source, {
    compilerOptions: {
      target: ts.ScriptTarget.ES2022,
      module: ts.ModuleKind.ESNext,
    },
  }).outputText;
  return import(
    `data:text/javascript;base64,${Buffer.from(js).toString("base64")}`
  );
}
const { sparklineSegments } = await load(
  "../../packages/data-viz/src/components/sparkline/segments.ts",
);
const { normalizedSparklineHeight } = await load(
  "../../packages/data-viz/src/internal/layout.ts",
);
const points = [
  { x: 0, y: null },
  { x: 5, y: 0 },
  { x: 12, y: null },
  { x: 15, y: null },
  { x: 27, y: 10 },
  { x: 39, y: null },
  { x: 42, y: 5 },
  { x: 60, y: null },
];
test("missing values are gaps by default; connection preserves observed zeros, order and coordinates", () => {
  assert.deepEqual(sparklineSegments(points), [
    [points[1]],
    [points[4]],
    [points[6]],
  ]);
  assert.deepEqual(sparklineSegments(points, true), [
    [points[1], points[4], points[6]],
  ]);
  assert.equal(points[2].y, null);
});
test("connection does not invent observations or extrapolate all-missing and singleton series", () => {
  for (const connect of [false, true]) {
    assert.deepEqual(sparklineSegments([], connect), []);
    assert.deepEqual(sparklineSegments([points[0], points[2]], connect), []);
    assert.deepEqual(
      sparklineSegments([points[0], points[1], points[2]], connect),
      [[points[1]]],
    );
  }
});
test("compact height preserves standard defaults and clamps explicit dimensions", () => {
  assert.equal(normalizedSparklineHeight(undefined), 32);
  assert.equal(normalizedSparklineHeight(5), 24);
  assert.equal(normalizedSparklineHeight(undefined, "sm"), 20);
  assert.equal(normalizedSparklineHeight(NaN, "sm"), 20);
  assert.equal(normalizedSparklineHeight(5, "sm"), 16);
  assert.equal(normalizedSparklineHeight(42, "sm"), 42);
  assert.equal(normalizedSparklineHeight(500, "sm"), 160);
});
