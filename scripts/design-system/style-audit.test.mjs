import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import {
  mkdtempSync,
  mkdirSync,
  writeFileSync,
  readFileSync,
  rmSync,
} from "node:fs";
import path from "node:path";
import os from "node:os";
import { fileURLToPath } from "node:url";
const cli = fileURLToPath(new URL("./style-audit.mjs", import.meta.url));
function fixture(fn) {
  const dir = mkdtempSync(path.join(os.tmpdir(), "plugmatica-style-"));
  const src = path.join(dir, "packages/ui-kit/src");
  mkdirSync(src, { recursive: true });
  const css = path.join(src, "button.css");
  const tsx = path.join(src, "button.tsx");
  const baseline = path.join(dir, "baseline.json");
  const exception = path.join(dir, "exception.json");
  const tokenRequests = path.join(dir, "token-requests.json");
  writeFileSync(
    css,
    `.btn { padding: var(--pm-space-2); border-width: 1px; transform: translateX(10px); }\n`,
  );
  writeFileSync(
    tsx,
    `const x = <div className="w-[13px]" style={{ fontSize: 13, paddingTop: 0, width: width, borderRadius: '6px', transform: \`translateX(\${x}px)\` }} />;`,
  );
  writeFileSync(exception, "[]");
  writeFileSync(tokenRequests, "[]");
  const run = (verb, extra = []) =>
    spawnSync(
      process.execPath,
      [
        cli,
        verb,
        "--root",
        dir,
        "--baseline",
        baseline,
        "--exceptions",
        exception,
        "--token-requests",
        tokenRequests,
        ...extra,
      ],
      { encoding: "utf8", env: process.env },
    );
  try {
    fn({ dir, css, tsx, baseline, exception, tokenRequests, run });
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}
test("CSS parser and TS AST detect literals; exclude runtime geometry and token usage", () =>
  fixture(({ run, baseline }) => {
    const r = run("baseline");
    assert.equal(r.status, 0, r.stderr);
    const b = JSON.parse(readFileSync(baseline, "utf8"));
    const items = b.candidates.map((f) => `${f.rule}:${f.property}:${f.value}`);
    assert(items.includes("css-literal:border-width:1px"));
    assert(items.includes("tsx-inline-style:font-size:13"));
    assert(items.includes("tsx-inline-style:border-radius:6px"));
    assert(items.includes("tsx-arbitrary-utility:className:w-[13px]"));
    assert(!items.some((x) => /translateX|padding-top|width:width/.test(x)));
    assert.equal(run("check").status, 0);
  }));
test("new raw decisions fail, but existing findings survive unchanged", () =>
  fixture(({ css, baseline, run }) => {
    assert.equal(run("baseline").status, 0);
    writeFileSync(
      css,
      ".btn { padding: var(--pm-space-2); border-width: 1px; transform: translateX(10px); margin: 13px; }\n",
    );
    const r = run("check");
    assert.equal(r.status, 1, r.stderr);
    assert.match(r.stdout, /NEW packages\/ui-kit\/src\/button.css/);
    assert.match(r.stdout, /margin: 13px/);
    assert.equal(
      JSON.parse(readFileSync(baseline, "utf8")).candidates.some(
        (f) => f.property === "margin",
      ),
      false,
      "check must not mutate baseline",
    );
  }));
test("approved exception must match exact path, property and value", () =>
  fixture(({ css, exception, run }) => {
    assert.equal(run("baseline").status, 0);
    writeFileSync(css, ".btn { border-width: 1px; margin: 13px; }\n");
    writeFileSync(
      exception,
      JSON.stringify([
        {
          status: "approved",
          path: "packages/ui-kit/src/button.css",
          line: "",
          property: "margin",
          value: "13px",
          reason: "technical geometry",
        },
      ]),
    );
    assert.equal(run("check").status, 0);
    writeFileSync(css, ".btn { border-width: 1px; margin: 14px; }\n");
    assert.equal(
      run("check").status,
      1,
      "approval must not cover a different raw value",
    );
  }));
test("media query breakpoint candidates are parsed and tracked", () =>
  fixture(({ css, run, baseline }) => {
    writeFileSync(
      css,
      "@media (max-width: 767px) { .x { color: hsl(var(--pm-foreground)); } }",
    );
    assert.equal(run("baseline").status, 0);
    const b = JSON.parse(readFileSync(baseline, "utf8"));
    assert(
      b.candidates.some(
        (f) => f.rule === "css-breakpoint" && f.property === "@media",
      ),
    );
    assert(
      !b.candidates.some(
        (f) => f.rule === "css-literal" && f.property === "color",
      ),
    );
  }));

test("named CSS colors and percentage paddings are audited, but semantic token roles are not", () =>
  fixture(({ css, run, baseline }) => {
    writeFileSync(
      css,
      ".btn { color: red; background: var(--pm-card); padding: 7%; }",
    );
    assert.equal(run("baseline").status, 0);
    const props = JSON.parse(readFileSync(baseline, "utf8")).candidates.map(
      (f) => f.property,
    );
    assert(props.includes("color"));
    assert(props.includes("padding"));
    assert(!props.includes("background"));
  }));

test("registered component token defaults are allowed only for an exact reviewed source/name/value", () =>
  fixture(({ dir, tokenRequests, run }) => {
    assert.equal(run("baseline").status, 0);
    const tokensFile = path.join(
      dir,
      "packages/ui-kit/src/foundations/tokens/component-tokens.css",
    );
    mkdirSync(path.dirname(tokensFile), { recursive: true });
    writeFileSync(tokensFile, ":root { --pm-test-dot-size: 7px; }");
    const row = {
      status: "implemented",
      track: "A",
      layer: "component",
      name: "--pm-test-dot-size",
      value: "7px",
      purpose: "Indicator geometry",
    };
    writeFileSync(tokenRequests, JSON.stringify([row]));
    const accepted = run("check");
    assert.equal(accepted.status, 0, accepted.stdout + accepted.stderr);
    assert.match(accepted.stdout, /1 exact governed token defaults/);
    // A name match does not license a different default, an unreviewed status,
    // or a design literal outside the canonical token foundation.
    writeFileSync(tokensFile, ":root { --pm-test-dot-size: 8px; }");
    assert.equal(run("check").status, 1, "changed value cannot bypass review");
    writeFileSync(tokensFile, ":root { --pm-test-dot-size: 7px; }");
    writeFileSync(
      tokenRequests,
      JSON.stringify([{ ...row, status: "proposed" }]),
    );
    assert.equal(run("check").status, 1, "proposed token is not implemented");
    writeFileSync(tokenRequests, JSON.stringify([row]));
    writeFileSync(
      path.join(dir, "packages/ui-kit/src/button.css"),
      ":root { --pm-test-dot-size: 7px; }",
    );
    assert.equal(
      run("check").status,
      1,
      "a registered token cannot license a local override",
    );
  }));

test("Style audit fails closed when an approval or token registry is absent", () =>
  fixture(({ exception, tokenRequests, run }) => {
    assert.equal(run("baseline").status, 0);
    rmSync(exception);
    const missingExceptions = run("check");
    assert.equal(missingExceptions.status, 2);
    assert.match(
      missingExceptions.stderr,
      /Missing design-system governance registry/,
    );
    writeFileSync(exception, "[]");
    rmSync(tokenRequests);
    const missingTokenRequests = run("check");
    assert.equal(missingTokenRequests.status, 2);
    assert.match(
      missingTokenRequests.stderr,
      /Missing design-system governance registry/,
    );
  }));

test("external registry consumer layout is not shipped library styling", () =>
  fixture(({ dir, run, baseline }) => {
    assert.equal(run("baseline").status, 0);
    const fixtureDir = path.join(
      dir,
      "packages/ui-kit/scripts/release/standalone-fixture/src",
    );
    mkdirSync(fixtureDir, { recursive: true });
    writeFileSync(
      path.join(fixtureDir, "style.css"),
      "main { max-width: 1100px; padding: 20px; }",
    );
    assert.equal(run("check").status, 0);
    writeFileSync(
      path.join(fixtureDir, "other.css"),
      "main { padding: 20px; }",
    );
    assert.equal(run("check").status, 1);
  }));

test("CSS wrapping preserves legacy baseline counts and detects real value changes", () =>
  fixture(({ css, baseline, run }) => {
    writeFileSync(css, ".btn { width: min(24px, 100%); }");
    assert.equal(run("baseline").status, 0);
    // Exercise a schema-1 record created before parenthesis normalization.
    const old = JSON.parse(readFileSync(baseline, "utf8"));
    const row = old.candidates.find((f) => f.property === "width");
    assert(row);
    row.value = "min( 24px, 100% )";
    row.fingerprint = createHash("sha256")
      .update([row.path, row.rule, row.property, row.value].join("\0"))
      .digest("hex")
      .slice(0, 20);
    const frozen = JSON.stringify(old);
    writeFileSync(baseline, frozen);
    writeFileSync(css, ".btn { width: min(\n  24px, 100%\n); }");
    assert.equal(run("check").status, 0);
    writeFileSync(
      css,
      ".btn { width: min(24px, 100%); width: min( 24px, 100% ); }",
    );
    assert.equal(
      run("check").status,
      1,
      "formatting cannot hide an extra instance",
    );
    writeFileSync(css, ".btn { width: min(25px, 100%); }");
    assert.equal(run("check").status, 1, "changed value requires review");
    assert.equal(readFileSync(baseline, "utf8"), frozen);
  }));

test("wrapped CSS exceptions and token defaults retain exact review boundaries", () =>
  fixture(({ css, dir, exception, tokenRequests, run }) => {
    assert.equal(run("baseline").status, 0);
    const value = "min(24px, 100%)";
    writeFileSync(
      exception,
      JSON.stringify([
        {
          status: "approved",
          path: "packages/ui-kit/src/button.css",
          line: "2",
          property: "width",
          value,
          reason: "technical geometry",
        },
      ]),
    );
    const tokens = path.join(
      dir,
      "packages/ui-kit/src/foundations/tokens/component-tokens.css",
    );
    mkdirSync(path.dirname(tokens), { recursive: true });
    writeFileSync(
      tokenRequests,
      JSON.stringify([
        {
          status: "implemented",
          track: "A",
          layer: "component",
          name: "--pm-test-width",
          value,
          purpose: "technical geometry",
        },
      ]),
    );
    writeFileSync(css, ".btn {\n  width: min(\n    24px, 100%\n  );\n}");
    writeFileSync(tokens, ":root { --pm-test-width: min( 24px, 100% ); }");
    assert.equal(run("check").status, 0);
    writeFileSync(css, "\n.btn {\n  width: min(24px, 100%);\n}");
    assert.equal(run("check").status, 1, "line-specific review must still match");
    writeFileSync(css, ".btn {\n  width: min(25px, 100%);\n}");
    assert.equal(
      run("check").status,
      1,
      "changed exception value requires review",
    );
    writeFileSync(css, ".btn {\n  width: min(24px, 100%);\n}");
    writeFileSync(tokens, ":root { --pm-test-width: min(25px, 100%); }");
    assert.equal(run("check").status, 1, "changed token value requires review");
  }));

test("wrapped token-based colors are not mistaken for literal colors", () =>
  fixture(({ css, run, baseline }) => {
    writeFileSync(
      css,
      ".btn { color: hsl(\n  var(--pm-foreground) / var(--pm-opacity)\n); }",
    );
    assert.equal(run("baseline").status, 0);
    assert(
      !JSON.parse(readFileSync(baseline, "utf8")).candidates.some(
        (f) => f.property === "color",
      ),
    );
    writeFileSync(css, ".btn { color: hsl(\n  200 50% 50%\n); }");
    assert.equal(run("check").status, 1, "raw color is still detected");
  }));
