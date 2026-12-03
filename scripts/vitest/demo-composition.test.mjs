import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { test } from "node:test";
import ts from "typescript";
import {
  collectCatalogue,
  root as repository,
} from "../../.storybook/demo-catalogue.mjs";

const components = fileURLToPath(
  new URL("../../packages/ui-kit/src/components/", import.meta.url),
);
const dataVizComponents = fileURLToPath(
  new URL("../../packages/data-viz/src/components/", import.meta.url),
);
const graphComponents = fileURLToPath(
  new URL("../../packages/graph/src/", import.meta.url),
);
const hostDemo = "extension-host/demo/field-host.tsx";
const hostBindings = new Set([
  "ExtensionActionStrip",
  "ExtensionFieldHost",
  "ExtensionLoadingState",
  "ExtensionPanelHost",
  "ExtensionSlotContainer",
]);
const migratedDataViz = [
  "area-chart",
  "bar-chart",
  "column-chart",
  "combo-chart",
  "donut-chart",
  "line-chart",
  "pie-chart",
  "scatter-chart",
  "sparkline",
  "stat",
];
// Grow the scope only when the corresponding group is migrated and tested.
const migrated = [
  "layout/stack",
  "layout/container",
  "layout/grid",
  "layout/spacer",
  "ui/typography",
  "surfaces/card",
  "ui/button",
  "ui/icons",
  "ui/skeleton",
  "ui/scroll-area",
  "ui/input",
  "ui/textarea",
  "ui/select",
  "ui/checkbox",
  "ui/radio",
  "ui/switch",
  "ui/input/password",
  "ui/input/search",
  "ui/input/number",
  "ui/input/otp",
  "ui/slider",
  "ui/number-range",
  "ui/rate",
  "ui/color-picker",
  "ui/date-picker",
  "ui/command",
  "ui/time-picker",
  "ui/cascader",
  "ui/tree-select",
  "ui/mentions",
  "form",
  "surfaces/settings-section",
  "ui/upload",
  "ui/transfer",
  "overlay/dialog",
  "ui/sheet",
  "overlay/popover",
  "ui/tooltip",
  "overlay/dropdown-menu",
  "feedback/callout",
  "feedback/banner",
  "overlay/toast",
  "ui/badge",
  "feedback/empty-state",
  "feedback/error-state",
  "feedback/progress",
  "ui/spinner",
  "ui/avatar",
  "ui/separator",
  "surfaces/accordion",
  "surfaces/collapsible",
  "surfaces/panel",
  "layout/page",
  "layout/page-header",
  "layout/sidebar",
  "navigation/breadcrumb",
  "navigation/nav-menu",
  "navigation/tabs",
  "navigation/toolbar",
  "data-display/DataTable",
  "data-display/list",
  "layout/resizable",
  "navigation/pagination",
  "navigation/stepper",
  "ui/calendar",
  "ui/description-list",
  "ui/kbd",
  "ui/timeline",
  "ui/tree",
  "extension-host",
];
const linkDemos = new Set([
  "layout/stack/demo/basic.tsx",
  "ui/button/demo/as-link.tsx",
]);
const extensionDemo = "ui/button/demo/semantic-default.tsx";
const stylingName = (name) =>
  /className$|^class$|^style$|^data-(?:variant|size|slot|tone|density|inset|direction|align|gap|justify|wrap)/i.test(
    name,
  );

const ownerRoots = {
  "ui-kit": components,
  "data-viz": dataVizComponents,
  graph: graphComponents,
};

function checkDemo(relative, owner = "ui-kit") {
  const text = readFileSync(path.join(ownerRoots[owner], relative), "utf8");
  const source = ts.createSourceFile(
    relative,
    text,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX,
  );
  assert.equal(source.parseDiagnostics.length, 0, `${relative}: invalid TSX`);
  const publicBindings = new Set();
  const fragments = new Set();
  const location = (node) =>
    `${relative}:${source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1}`;
  for (const node of source.statements) {
    if (
      !ts.isImportDeclaration(node) ||
      !ts.isStringLiteral(node.moduleSpecifier)
    )
      continue;
    const module = node.moduleSpecifier.text;
    const bindings = node.importClause?.namedBindings;
    if (
      module === "@plugmatica/ui-kit" ||
      (owner === "data-viz" && module === "@plugmatica/data-viz") ||
      (owner === "graph" && module === "@plugmatica/graph")
    ) {
      assert(
        bindings && ts.isNamedImports(bindings),
        `${location(node)}: import public named components`,
      );
      for (const binding of bindings.elements)
        if (!binding.isTypeOnly && !node.importClause.isTypeOnly)
          publicBindings.add(binding.name.text);
    } else if (
      owner === "ui-kit" &&
      relative === hostDemo &&
      module === "@plugmatica/ui-kit/host"
    ) {
      // This is the designated host-maintainer workshop, not a plugin example.
      assert(
        bindings && ts.isNamedImports(bindings),
        `${location(node)}: use named host primitives`,
      );
      for (const binding of bindings.elements) {
        assert(
          hostBindings.has((binding.propertyName ?? binding.name).text),
          `${location(node)}: only designated host presentation primitives are allowed`,
        );
        publicBindings.add(binding.name.text);
      }
    } else if (module === "react") {
      if (node.importClause?.name)
        fragments.add(`${node.importClause.name.text}.Fragment`);
      if (bindings && ts.isNamespaceImport(bindings))
        fragments.add(`${bindings.name.text}.Fragment`);
      if (bindings && ts.isNamedImports(bindings))
        for (const binding of bindings.elements)
          if ((binding.propertyName ?? binding.name).text === "Fragment")
            fragments.add(binding.name.text);
    } else if (module === "react-hook-form") {
      // The public Form accepts a React Hook Form instance, not presentation.
      assert(
        relative.startsWith("form/demo/") ||
          relative === "ui/calendar/demo/basic.tsx" ||
          relative === "surfaces/settings-section/demo/actions.tsx" ||
          [
            "layout/grid/demo/tracks.tsx",
            "ui/input/demo/invalid.tsx",
            "ui/textarea/demo/basic.tsx",
            "ui/select/demo/basic.tsx",
            "ui/radio/demo/basic.tsx",
            "ui/switch/demo/with-description.tsx",
            "ui/sheet/demo/basic.tsx",
            "overlay/popover/demo/controlled.tsx",
          ].includes(relative),
        `${location(node)}: React Hook Form is allowed only for the public Form composition`,
      );
    } else if (
      module === "@tanstack/react-table" &&
      relative.startsWith("data-display/DataTable/demo/")
    ) {
      // DataTable accepts TanStack types; demos must not import its runtime or presentation.
      assert(
        node.importClause?.isTypeOnly,
        `${location(node)}: only public DataTable contract types are allowed`,
      );
    } else if (
      module === "date-fns" &&
      /^(ui\/calendar|ui\/timeline)\/demo\//.test(relative)
    ) {
      // Date calculations for the local demo data, not visual components.
      assert(
        bindings &&
          ts.isNamedImports(bindings) &&
          bindings.elements.every((binding) =>
            [
              "addHours",
              "startOfDay",
              "setHours",
              "subMinutes",
              "subDays",
              "subHours",
            ].includes((binding.propertyName ?? binding.name).text),
          ),
        `${location(node)}: only local date helpers are allowed`,
      );
    } else if (
      (relative === extensionDemo &&
        module === "../../../../demo-support/DemoExtensionHost") ||
      (relative === "form/demo/wizard-private.tsx" &&
        module === "../../../demo-support/DemoExtensionHost") ||
      ([
        "surfaces/settings-section/demo/private.tsx",
        "surfaces/panel/demo/controlled-open.tsx",
        "navigation/tabs/demo/private.tsx",
        "data-display/DataTable/demo/extension-contributions.tsx",
      ].includes(relative) &&
        module === "../../../../demo-support/DemoExtensionHost")
    ) {
      publicBindings.add("DemoExtensionHost"); // Semantic runtime test fixture, not a visual wrapper.
    } else
      assert.fail(
        `${location(node)}: non-public component or stylesheet import: ${module}`,
      );
  }
  if (owner === "data-viz" && relative === "line-chart/demo/states.tsx")
    publicBindings.add("StateCell"); // Demo-local composition; its body is checked below.
  if (relative === "form/demo/shared-context.tsx")
    publicBindings.add("ContextReader"); // Demo-local hook reader; its body is checked below.
  if (relative === "overlay/dialog/demo/sizes.tsx")
    publicBindings.add("SizeExample"); // Demo-local helper; its body is checked below.
  if (relative.startsWith("overlay/toast/demo/"))
    publicBindings.add("Controls"); // Local hook consumer inside AppToastProvider; its JSX is checked below.
  function visit(node) {
    if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
      const tag = node.tagName.getText(source);
      if (tag === "a" && linkDemos.has(relative)) {
        const parent = node.parent.parent;
        assert(
          ts.isJsxElement(parent) &&
            parent.openingElement.tagName.getText(source) === "Button" &&
            parent.openingElement.attributes.properties.some(
              (prop) =>
                ts.isJsxAttribute(prop) &&
                prop.name.getText(source) === "asChild" &&
                !prop.initializer,
            ),
          `${location(node)}: native anchor is only allowed as the semantic child of Button asChild`,
        );
      } else
        assert(
          fragments.has(tag) || publicBindings.has(tag.split(".")[0]),
          `${location(node)}: use a public UI Kit component, not <${tag}>`,
        );
    }
    if (ts.isJsxAttribute(node))
      assert(
        !stylingName(node.name.getText(source)),
        `${location(node)}: presentation override`,
      );
    if (ts.isPropertyAssignment(node))
      assert(
        !stylingName(node.name.getText(source).replace(/^['"]|['"]$/g, "")),
        `${location(node)}: nested presentation override`,
      );
    if (
      ts.isNewExpression(node) &&
      node.expression.getText(source) === "FormData"
    )
      assert.fail(
        `${location(node)}: use registered Form values instead of reading the DOM`,
      );
    if (ts.isJsxSpreadAttribute(node))
      assert.fail(`${location(node)}: use explicit public demo props`);
    ts.forEachChild(node, visit);
  }
  visit(source);
}

for (const group of migrated) {
  test(`${group} demos compose public components without presentation overrides`, () => {
    const files = readdirSync(path.join(components, group, "demo"))
      .filter((name) => name.endsWith(".tsx"))
      .sort();
    assert(files.length > 0, `No demos found for ${group}`);
    for (const file of files) checkDemo(`${group}/demo/${file}`);
  });
}

for (const group of migratedDataViz) {
  test(`data-viz/${group} demos compose public components without presentation overrides`, () => {
    const files = readdirSync(path.join(dataVizComponents, group, "demo"))
      .filter((name) => name.endsWith(".tsx"))
      .sort();
    assert(files.length > 0, `No demos found for ${group}`);
    for (const file of files) checkDemo(`${group}/demo/${file}`, "data-viz");
  });
}

const graphDemos = readdirSync(path.join(graphComponents, "demo"))
  .filter((name) => name.endsWith(".tsx"))
  .sort();
for (const file of graphDemos) {
  test(`graph/${file} composes public components without presentation overrides`, () =>
    checkDemo(`demo/${file}`, "graph"));
}

// The catalogue is already responsible for rejecting orphaned executable demos.
// Prove that this guard covers every catalogue entry, including new groups.
test("pure composition guard covers every executable Storybook demo", () => {
  const guarded = [
    ...migrated.flatMap((group) =>
      readdirSync(path.join(components, group, "demo"))
        .filter((file) => file.endsWith(".tsx"))
        .map((file) => path.join(components, group, "demo", file)),
    ),
    ...migratedDataViz.flatMap((group) =>
      readdirSync(path.join(dataVizComponents, group, "demo"))
        .filter((file) => file.endsWith(".tsx"))
        .map((file) => path.join(dataVizComponents, group, "demo", file)),
    ),
    ...graphDemos.map((file) => path.join(graphComponents, "demo", file)),
  ].map((file) => path.relative(repository, file).split(path.sep).join("/"));
  const catalogue = collectCatalogue(repository).flatMap((group) =>
    group.demos.map((demo) => demo.source),
  );
  assert.equal(
    new Set(guarded).size,
    guarded.length,
    "duplicate composition guard coverage",
  );
  assert.deepEqual(
    guarded.sort(),
    catalogue.sort(),
    "every canonical demo must be guarded",
  );
});
