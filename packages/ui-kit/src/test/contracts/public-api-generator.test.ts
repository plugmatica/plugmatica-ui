// @vitest-environment node
import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
// @ts-expect-error JavaScript generator intentionally exposes no declaration file.
import { createPublicApiSnapshot } from "../../../scripts/update-api.mjs";

const fixtures: string[] = [];
afterEach(() => {
  for (const directory of fixtures.splice(0)) {
    fs.rmSync(directory, { recursive: true, force: true });
  }
});

describe("public API generator lexer", () => {
  it("does not treat apostrophes, braces or semicolons in JSDoc as TypeScript syntax", () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), "pm-api-parser-"));
    fixtures.push(root);
    fs.mkdirSync(path.join(root, "src"));
    fs.writeFileSync(
      path.join(root, "package.json"),
      JSON.stringify({
        name: "@test/api-lexer",
        exports: {},
      }),
    );
    fs.writeFileSync(
      path.join(root, "src/index.ts"),
      'export * from "./widget";\n',
    );
    fs.writeFileSync(
      path.join(root, "src/widget.ts"),
      [
        'export interface WidgetProps extends Omit<Record<string, unknown>, "title"> {',
        "  /** An owner's 🌍 display text; this semicolon does not end the interface. */",
        "  title?: string;",
        '  /** The example { key: "retry" } is descriptive, not an object body. */',
        "  onAction?: (key: string) => void;",
        "  /** Escape hatch. */",
        "  actionContent?: unknown;",
        "}",
        'export type AnotherProps = { density?: "compact" | "default" };',
      ].join("\n"),
    );

    const snapshot = createPublicApiSnapshot(root);
    const widget = snapshot.props.find(
      (entry: { name: string }) => entry.name === "WidgetProps",
    );
    expect(widget?.props).toEqual(["actionContent", "onAction", "title"]);
    expect(widget?.callbacks).toEqual(["onAction"]);
    const another = snapshot.props.find(
      (entry: { name: string }) => entry.name === "AnotherProps",
    );
    expect(another?.props).toEqual(["density"]);
  });
});
