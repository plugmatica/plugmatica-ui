// Actual public TypeScript declarations; no fake docgen or component props.
import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { collectCatalogue, renderGroup, root } from "./demo-catalogue.mjs";
import { collectApiReferences } from "./api-reference.mjs";

const groups = collectCatalogue();
const refs = collectApiReferences(root, groups);
const get = (id, name) => {
  const record = refs.get(id)?.find((record) => record.name === name);
  assert(record, `Missing ${id}: ${name}`);
  return record;
};
const row = (record, name) => {
  const prop = record.props.find((prop) => prop.name === name);
  assert(prop, `${record.name}: missing ${name}`);
  return prop;
};

test("source contracts cover every group and are independent of Storybook Controls", () => {
  for (const group of groups) {
    const contracts = refs.get(group.id);
    assert(contracts?.length, group.title);
    assert.equal(
      new Set(contracts.map((contract) => contract.name)).size,
      contracts.length,
      group.title,
    );
    for (const contract of contracts) {
      assert(contract.contract.length > 0, contract.name);
      assert(!path.isAbsolute(contract.source), contract.source);
      assert.equal(
        new Set(contract.props.map((prop) => prop.name)).size,
        contract.props.length,
        contract.name,
      );
    }
    const source = renderGroup(group, root, contracts);
    assert(
      source.includes(`const apiContracts = ${JSON.stringify(contracts)};`),
    );
    assert(source.includes("<ApiReference contracts={apiContracts} />"));
    assert(source.includes("plugmaticaApi: { contracts: apiContracts }"));
    assert(!source.includes("<ArgTypes"));
    assert.throws(() => renderGroup(group, root, []), /Missing API contracts/);
  }
  console.log(
    `Public source: ${groups.length} groups, ${[...refs.values()].flat().length} contracts, ${[...refs.values()].flat().reduce((n, r) => n + r.props.length, 0)} prop rows.`,
  );
});

test("source contracts retain real generic, compound, inline and inherited declarations", () => {
  const button = get("ui-kit-button", "ButtonProps");
  assert.equal(row(button, "variant").type, "ButtonVariant");
  assert.equal(row(button, "variant").required, false);
  assert.equal(row(button, "variant").defaultValue, '"solid"');
  assert.match(row(button, "variant").description, /Visual style/);
  assert.equal(
    row(get("ui-kit-button", "CopyButtonProps"), "value").required,
    true,
  );
  const data = get("ui-kit-datatable", "DataTableProps");
  assert(row(data, "data").required && row(data, "columns").required);
  assert.match(data.contract, /interface DataTableProps</);
  assert(row(get("ui-kit-form", "FormProps"), "form").required);
  assert(row(get("ui-kit-form", "WizardProps"), "children").required);
  assert(row(get("data-viz-area-chart", "AreaChartProps"), "data"));
  assert(row(get("graph-canvas", "GraphCanvasProps"), "showControls"));
  assert(row(get("ui-kit-accordion", "AccordionProps"), "items").required);
  assert.match(
    get("ui-kit-accordion", "AccordionProps").contract,
    /AccordionSingleProps[\s\S]*AccordionMultipleProps/,
  );
  assert.match(
    get("ui-kit-skeleton", "SkeletonProps").contract,
    /React.HTMLAttributes<HTMLDivElement>/,
  );
  assert.match(
    get("ui-kit-radio", "RadioGroupProps").contract,
    /RadioGroupPrimitive.RadioGroupProps/,
  );
  assert.match(
    row(
      get("ui-kit-extension-host-primitives", "ExtensionFieldHost"),
      "htmlFor",
    ).description,
    /visible label native/,
  );
});

test("installed prop resolution includes real external primitive props", () => {
  // Do not accept an unresolved external alias as a complete installed check.
  row(get("ui-kit-radio", "RadioGroupProps"), "value");
  row(get("ui-kit-popover", "Popover"), "open");
  row(get("ui-kit-tooltip", "TooltipProviderProps"), "delayDuration");
});

test("installed static API renderer produces actual prop tables without docgen", async () => {
  const { createElement } = await import("react");
  const { renderToStaticMarkup } = await import("react-dom/server");
  const { transformWithEsbuild } = await import("vite");
  const require = createRequire(import.meta.url);
  const file = path.join(root, ".storybook/ApiReference.tsx");
  const compiled = await transformWithEsbuild(
    readFileSync(file, "utf8"),
    file,
    { jsx: "automatic", jsxImportSource: "react", format: "cjs" },
  );
  const module = { exports: {} };
  Function(
    "require",
    "module",
    "exports",
    compiled.code,
  )(require, module, module.exports);
  const markup = renderToStaticMarkup(
    createElement(module.exports.ApiReference, {
      contracts: refs.get("ui-kit-button"),
    }),
  );
  assert.match(markup, /<table/);
  // Check the prop and its type in adjacent cells, regardless of presentation attributes.
  assert.match(
    markup,
    /<code\b[^>]*>variant<\/code><\/td><td\b[^>]*><code\b[^>]*>ButtonVariant<\/code>/,
  );
  assert.match(markup, /Visual style of the button/);
  assert.doesNotMatch(markup, /This story has no controls/);
  const skeleton = renderToStaticMarkup(
    createElement(module.exports.ApiReference, {
      contracts: refs.get("ui-kit-skeleton"),
    }),
  );
  assert.match(skeleton, /React.HTMLAttributes/);
});
