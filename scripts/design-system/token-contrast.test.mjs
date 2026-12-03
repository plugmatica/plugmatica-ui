import assert from "node:assert/strict";
import { test } from "node:test";
import { inspectTokenSources, varReferences } from "./token-contract.mjs";
import { inspectContrast } from "./contrast-audit.mjs";

test("token references retain nested fallbacks", () => {
  assert.deepEqual(varReferences("var(--pm-first, var(--pm-second))"), [
    { name: "--pm-first", fallback: true },
    { name: "--pm-second", fallback: false },
  ]);
});
test("missing token references and cycles are rejected in both themes", () => {
  const report = inspectTokenSources(
    ":root { --pm-a: var(--pm-b); --pm-b: var(--pm-a); --pm-c: var(--pm-missing); }",
    "",
  );
  for (const theme of ["light", "dark"]) {
    assert(
      report.errors.some(
        (error) => error.includes(theme) && error.includes("cycle"),
      ),
    );
    assert(
      report.errors.some(
        (error) =>
          error.includes(theme) && error.includes("undefined --pm-missing"),
      ),
    );
  }
});
test("contrast requires AA in both palettes and rejects unknown tokens", () => {
  const css =
    ':root { --pm-fg: 0 0% 0%; --pm-bg: 0 0% 100%; } [data-theme="dark"] { --pm-fg: 0 0% 20%; --pm-bg: 0 0% 21%; }';
  const contract = {
    normalTextMinimum: 4.5,
    groups: [
      { label: "Text", foreground: "--pm-fg", backgrounds: ["--pm-bg"] },
    ],
  };
  const report = inspectContrast(css, contract);
  assert.equal(report.checkedPairs, 2);
  assert(report.rows.find((row) => row.theme === "light").pass);
  assert(!report.rows.find((row) => row.theme === "dark").pass);
  assert.throws(
    () => inspectContrast(css, { ...contract, normalTextMinimum: 3 }),
    /4.5/,
  );
  assert(
    inspectContrast(css, {
      ...contract,
      groups: [
        {
          label: "Missing",
          foreground: "--pm-unknown",
          backgrounds: ["--pm-bg"],
        },
      ],
    }).errors.length > 0,
  );
});
