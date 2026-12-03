// @vitest-environment node

import { describe, expect, it } from "vitest";
import { packageRoot, read } from "./helpers";
// prettier-ignore
// @ts-expect-error JavaScript generator module has no declaration file.
import { createPublicApiSnapshot, createPublicPropReport, serializePublicApiSnapshot } from "../../../scripts/update-api.mjs";

type PublicPropEntry = {
  name: string;
  source: string;
  props?: string[];
  callbacks?: string[];
  semanticExtension?: boolean;
};

type PublicApiSnapshot = {
  entrypoints?: {
    root?: { symbols?: string[] };
    host?: { symbols?: string[] };
    semantic?: { symbols?: string[] };
  };
  props?: PublicPropEntry[];
};

type SemanticPolicy = {
  standardSemanticProps?: Record<string, string>;
  structuredActions?: Record<
    string,
    {
      modelProps?: string[];
      handlerProps?: string[];
      escapeHatch?: string;
      inherits?: string;
    }
  >;
  intentionallyComposedActionRegions?: Record<string, string[]>;
};

const snapshot = createPublicApiSnapshot(packageRoot) as PublicApiSnapshot;
const rootSymbols = new Set(snapshot.entrypoints?.root?.symbols ?? []);
const byName = new Map(
  (snapshot.props ?? []).map((entry) => [entry.name, entry]),
);
const semanticPolicy = JSON.parse(
  read("src/test/contracts/fixtures/semantic-component-contracts.json"),
) as SemanticPolicy;

describe("public API contract", () => {
  // Generated API artifacts are owned alongside the public symbol contract,
  // not by a second source-inventory suite.
  it("keeps the generated public API and prop inventory in sync", () => {
    expect(read("api/public-api.snapshot.json")).toBe(
      serializePublicApiSnapshot(packageRoot),
    );
    expect(read("api/public-props.md")).toBe(
      createPublicPropReport(packageRoot, createPublicApiSnapshot(packageRoot)),
    );
  });

  it("keeps the package API named and discoverable", () => {
    expect(
      rootSymbols.has("default"),
      "root package must not expose a default component export",
    ).toBe(false);
  });

  it("keeps implementation primitives and legacy semantic aliases private", () => {
    for (const symbol of [
      "SemanticButton",
      "ButtonPrimitive",
      "CardPrimitive",
      "GridPrimitive",
      "PanelPrimitive",
      "ActionButton",
      "DataTableFacetedFilter",
      "DataTableFilterMenu",
      "DataTableFilterRow",
      "DataTablePagination",
      "DataTableToolbar",
      "Drawer",
      "DrawerProps",
    ]) {
      expect(rootSymbols.has(symbol), `${symbol} must not be public`).toBe(
        false,
      );
    }

    for (const symbol of rootSymbols) {
      expect(
        symbol,
        `implementation primitive '${symbol}' leaked publicly`,
      ).not.toMatch(/Primitive(?:Props)?$/);
      expect(
        symbol,
        `internal extension lifecycle '${symbol}' leaked publicly`,
      ).not.toMatch(
        /^(?:createSemantic|useSemanticExtension|useExtension(?:Surface|Operation|Contributions|Collection))/,
      );
    }
  });

  it("keeps the canonical semantic and props-first models public", () => {
    for (const symbol of [
      "ActionDefinition",
      "ActionHandler",
      "ToolbarItem",
      "Button",
      "Card",
      "DataTable",
      "Form",
      "Grid",
      "List",
      "NavMenu",
      "Page",
      "PageHeader",
      "Panel",
      "SettingsSection",
      "Tabs",
    ]) {
      expect(rootSymbols.has(symbol), `${symbol} must remain public`).toBe(
        true,
      );
    }
    expect(
      rootSymbols.has("Wizard"),
      "Wizard is exposed through Form.Wizard/Form.Step",
    ).toBe(false);
  });

  it("keeps plugin-author and host/runtime entrypoints separate", () => {
    const manifest = JSON.parse(read("package.json"));
    const rootEntry = read("src/index.ts");
    const componentsEntry = read("src/components/index.ts");
    const hostEntry = read("src/host.ts");
    const autoExtensibility = read("src/auto-extensibility.ts");
    const formEntry = read("src/components/form/index.ts");
    const tsup = read("tsup.config.ts");

    for (const forbidden of [
      "auto-extensibility",
      "extension-host",
      "patterns/slot-frame",
    ]) {
      expect(
        rootEntry.includes(forbidden) || componentsEntry.includes(forbidden),
        `ordinary root leaks host/runtime module '${forbidden}'`,
      ).toBe(false);
    }

    expect(hostEntry).toContain('export * from "./auto-extensibility"');
    expect(autoExtensibility).toContain("components/extension-host/index");
    expect(autoExtensibility).toContain("components/patterns/slot-frame/index");
    expect(formEntry).not.toMatch(/export\s+\*\s+from\s+["']\.\/Wizard["']/);
    expect(manifest.exports?.["./host"]).toBeTruthy();
    expect(manifest.exports?.["./semantic"]).toBeTruthy();
    expect(tsup).toContain('host: "src/host.ts"');
    expect(tsup).toContain('semantic: "src/semantic.ts"');

    const semanticEntry = read("src/semantic.ts");
    expect(semanticEntry).toContain("useSemanticExtension");
    expect(semanticEntry).toContain("resolveSemanticComponentRuntime");
    expect(rootEntry).not.toContain('from "./semantic"');
    expect(manifest.exports?.["./tokens/shadcn-bridge.css"]).toBeUndefined();
    expect(manifest.exports?.["./components.scoped.css"]).toBeUndefined();
    expect(manifest.exports?.["./extensions"]).toBeUndefined();
    expect(manifest.exports?.["./components/extensions"]).toBeUndefined();
  });

  it("keeps ActionDefinition declarative and owner-executed", () => {
    const source = read("src/components/ui/button/ActionDefinition.ts");
    const definition = source.slice(
      source.indexOf("export interface ActionDefinition"),
      source.indexOf("/** Owner-side execution handler"),
    );

    for (const required of ["key", "label"]) {
      expect(definition).toMatch(new RegExp(`\\b${required}\\??\\s*:`));
    }
    for (const forbidden of [
      "onClick",
      "onAction",
      "handler",
      "execute",
      "className",
      "size",
      "iconSize",
      "density",
      "shape",
      "justify",
    ]) {
      expect(
        definition,
        `ActionDefinition must not contain '${forbidden}'`,
      ).not.toMatch(new RegExp(`\\b${forbidden}\\??\\s*:`));
    }
  });

  it("keeps standard semantic components extension-aware by default", () => {
    for (const [typeName, surface] of Object.entries(
      semanticPolicy.standardSemanticProps ?? {},
    )) {
      const entry = byName.get(typeName);
      expect(
        entry,
        `${typeName} is referenced by semantic policy`,
      ).toBeDefined();
      expect(
        entry?.semanticExtension,
        `${typeName} standard '${surface}' component must remain extension-aware`,
      ).toBe(true);
    }
  });

  it("keeps structured action owners aligned with policy", () => {
    for (const [typeName, policy] of Object.entries(
      semanticPolicy.structuredActions ?? {},
    )) {
      const entry = byName.get(typeName);
      expect(
        entry,
        `${typeName} is referenced by structured-action policy`,
      ).toBeDefined();
      if (!entry) continue;
      const props = new Set(entry.props ?? []);

      for (const name of policy.modelProps ?? []) {
        expect(props, `${typeName} is missing model prop '${name}'`).toContain(
          name,
        );
      }
      for (const name of policy.handlerProps ?? []) {
        expect(
          props,
          `${typeName} is missing handler prop '${name}'`,
        ).toContain(name);
      }
      if (policy.escapeHatch) {
        expect(
          props,
          `${typeName} is missing escape hatch '${policy.escapeHatch}'`,
        ).toContain(policy.escapeHatch);
      }
      if (policy.inherits) {
        expect(read(entry.source)).toContain(policy.inherits);
      }
    }
  });

  it("keeps intentionally composed action regions available", () => {
    for (const [typeName, propNames] of Object.entries(
      semanticPolicy.intentionallyComposedActionRegions ?? {},
    )) {
      const entry = byName.get(typeName);
      expect(
        entry,
        `${typeName} is referenced by composed-action policy`,
      ).toBeDefined();
      if (!entry) continue;
      const props = new Set(entry.props ?? []);
      const source = read(entry.source);
      for (const name of propNames) {
        const declaredInSource = new RegExp(`\\b${name}\\??\\s*:`).test(source);
        expect(
          props.has(name) || declaredInSource,
          `${typeName} is missing intentionally composed action region '${name}'`,
        ).toBe(true);
      }
    }
  });
});
