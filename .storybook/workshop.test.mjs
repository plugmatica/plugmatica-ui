import assert from "node:assert/strict";
import {
  readFileSync,
  existsSync,
  readdirSync,
  mkdtempSync,
  mkdirSync,
  writeFileSync,
  rmSync,
  unlinkSync,
} from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import os from "node:os";
import { test } from "node:test";
import { sourceEntries } from "./source-entries.mjs";
import {
  verifyWorkshopIndex,
  workshopExpectedEntries,
  verifyVisualFeatures,
} from "./verify-output.mjs";
import {
  collectCatalogue,
  renderGroup,
  generateCatalogue,
} from "./demo-catalogue.mjs";
import {
  firstSeenLayers,
  verifyPreviewHead,
  verifyWorkshopCss,
  expectedLayers,
} from "./verify-css.mjs";
import { stylesheetEntry } from "./compile-css.mjs";
const root = fileURLToPath(new URL("../", import.meta.url));
const read = (p) => readFileSync(path.join(root, p), "utf8");
const manifest = JSON.parse(read("package.json"));
// Only the source-only fixture uses a synthetic API record. Actual generation
// and the installed API tests use the real TypeScript public entry points.
const fixtureContracts = [
  {
    name: "ExampleProps",
    source: "fixture.ts",
    description: "",
    contract: "interface ExampleProps { value?: string }",
    props: [
      {
        name: "value",
        type: "string",
        required: false,
        description: "",
        defaultValue: "",
        origin: "Declared",
      },
    ],
  },
];
const fixtureReferences = (_base, groups) =>
  new Map(groups.map((group) => [group.id, fixtureContracts]));
const owners = ["semantic-contracts", "i18n", "ui-kit", "data-viz", "graph"];
test("workshop is private, root-only, and uses the existing package-manager pin", () => {
  assert.equal(manifest.private, true);
  assert.equal(manifest.packageManager, "pnpm@10.33.0");
  assert.equal(
    manifest.devDependencies.storybook,
    manifest.devDependencies["@storybook/react-vite"],
  );
  assert.equal(
    manifest.devDependencies["@storybook/addon-docs"],
    manifest.devDependencies.storybook,
  );
  for (const owner of owners) {
    assert.equal(
      manifest.devDependencies[`@plugmatica/${owner}`],
      "workspace:*",
    );
    const pkg = JSON.parse(read(`packages/${owner}/package.json`));
    assert.equal(pkg.name, `@plugmatica/${owner}`);
    assert(!JSON.stringify(pkg).includes("storybook"));
  }
  for (const name of Object.keys(manifest.devDependencies))
    assert(!/playwright|puppeteer|test-runner|addon-vitest/i.test(name));
});
test("exact source aliases are real owner entry points and TypeScript agrees", () => {
  const tsconfig = JSON.parse(read("tsconfig.storybook.json"));
  assert.deepEqual(
    tsconfig.compilerOptions.paths,
    Object.fromEntries(
      Object.entries(sourceEntries).map(([name, entry]) => [
        name,
        [`./${entry}`],
      ]),
    ),
  );
  for (const [name, entry] of Object.entries(sourceEntries)) {
    assert(existsSync(path.join(root, entry)), entry);
    assert(new RegExp(`^${name}$`).test(name));
    assert(!new RegExp(`^${name}$`).test(`${name}/unmatched`));
  }
  assert(read(".storybook/main.ts").includes("find: new RegExp(`^${name}$`)"));
  assert(
    read(".storybook/main.ts").includes('addons: ["@storybook/addon-docs"]'),
  );
});
test("all owner demos, native Docs and real component bindings share one group", () => {
  const groups = collectCatalogue(root);
  const demos = groups.flatMap((group) => group.demos);
  assert(demos.length > 0, "Expected the owner demo catalogue");
  assert.equal(new Set(demos.map((demo) => demo.source)).size, demos.length);
  assert(groups.every((g) => !Object.hasOwn(g, "playground")));
  for (const group of groups) {
    const rendered = renderGroup(group, root, fixtureContracts);
    const destination = path.join(
      root,
      ".storybook/.generated/stories",
      group.file,
    );
    const imports = [
      ...rendered.matchAll(
        /import (?:Example\d+|\{ \w+ as Example\d+ \}) from "(\.\.[^"\n]+)"/g,
      ),
    ].map((match) =>
      path.resolve(path.dirname(destination), `${match[1]}.tsx`),
    );
    const raw = [
      ...rendered.matchAll(
        /import Example\d+Source from "(\.\.[^"\n]+)\?raw"/g,
      ),
    ].map((match) => path.resolve(path.dirname(destination), match[1]));
    assert.deepEqual(
      imports,
      group.demos.map((demo) => path.join(root, demo.source)),
    );
    assert.deepEqual(raw, imports);
    assert(imports.every(existsSync));
    assert.equal(
      [...rendered.matchAll(/export const \w+: Story =/g)].length,
      group.demos.length,
    );
    assert(!group.title.includes("/Examples"));
    assert(rendered.includes('tags: ["autodocs"]'));
    assert(rendered.includes(`component: ${group.component}`));
    assert.equal((rendered.match(/<ApiReference contracts=/g) ?? []).length, 1);
    assert(!rendered.includes("<ArgTypes"));
    assert.deepEqual(
      [
        ...rendered.matchAll(
          /<Canvas of=\{(Demo\w+)\} sourceState="hidden" \/>/g,
        ),
      ].map((m) => m[1]),
      group.demos.map((d) => d.key),
    );
    assert.equal(
      (rendered.match(/render: \(\) => <Example\d+ \/>/g) ?? []).length,
      group.demos.length,
    );
    assert.doesNotMatch(
      rendered,
      /\b(?:args|argTypes):|<Controls\b|\b(?:selectDemoArgs|PilotPlayground)\b/,
    );
    for (const [index, demo] of group.demos.entries()) {
      assert(
        rendered.includes(
          `plugmaticaExample: { path: ${JSON.stringify(demo.source)}, code: Example${index}Source }`,
        ),
      );
      assert(
        rendered.includes(
          `source: { code: Example${index}Source, type: "code", language: "tsx" }`,
        ),
      );
      assert.doesNotMatch(
        read(demo.source),
        /\b(?:demoArgs|demoArgTypes)\b/,
        demo.source,
      );
    }
    assert.equal(
      (rendered.match(/plugmaticaExample: \{/g) ?? []).length,
      group.demos.length,
    );
    assert(rendered.includes("plugmaticaApi: { contracts: apiContracts }"));
    assert(!rendered.includes("export const Playground"));
    for (const section of group.sections.filter((s) => s.kind === "markdown"))
      assert(rendered.includes(JSON.stringify(section.value)));
    assert(!rendered.includes("<!-- AUTO_PROPS -->"));
    const guideBlocks = rendered.slice(
      rendered.indexOf("page: () =>"),
      rendered.indexOf("export default meta;"),
    );
    let cursor = 0;
    for (const section of group.sections) {
      const fragment =
        section.kind === "markdown"
          ? JSON.stringify(section.value)
          : section.kind === "props"
            ? "<ApiReference contracts="
            : `<Canvas of={${section.key}} sourceState="hidden" />`;
      const next = guideBlocks.indexOf(fragment, cursor);
      assert(
        next >= cursor,
        `${group.title}: lost authored guide ordering for ${section.kind}`,
      );
      cursor = next + fragment.length;
    }
  }
  const button = groups.find(
    (group) => group.title === "UI Kit/Data Input/Button",
  );
  assert(button.component === "Button");
  const table = groups.find(
    (group) => group.title === "UI Kit/Data Display/DataTable",
  );
  assert(table.component === "DataTable" && table.demos.length > 5);
  const input = groups.find(
    (group) => group.title === "UI Kit/Data Input/Input",
  );
  assert(input.related.includes("PasswordInput"));
  assert(
    input.demos.some((d) => d.source.endsWith("input/password/demo/basic.tsx")),
  );
  assert(input.demos.some((d) => d.source.endsWith("input/demo/basic.tsx")));
  const host = groups.find((g) => g.component === "ExtensionFieldHost");
  assert.equal(host.entry, "@plugmatica/ui-kit/host");
  assert(
    read(".storybook/main.ts").includes(
      'stories: ["./.generated/stories/**/*.stories.tsx"]',
    ),
  );
  assert(!read(".storybook/main.ts").includes('"../stories/**/*.stories.tsx"'));
  assert(
    JSON.parse(read("tsconfig.storybook.json")).include.includes(
      ".storybook/.generated/stories/**/*.stories.tsx",
    ),
  );
  assert(read(".storybook/vite-env.d.ts").includes('types="vite/client"'));
});
test("guide category determines navigation but never changes the existing story IDs", () => {
  const groups = collectCatalogue(root);
  for (const group of groups) {
    if (group.entry === "@plugmatica/graph") {
      assert(!group.category);
      continue;
    }
    const category = read(group.guide)
      .match(/^category:\s*(.+)$/m)?.[1]
      .trim();
    assert.equal(group.category, category);
    assert.equal(
      group.title,
      `${group.stableTitle.split("/")[0]}/${category}/${group.stableTitle.split("/")[1]}`,
    );
    assert.equal(
      group.id,
      group.stableTitle.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
    );
  }
  assert.equal(
    groups.find((g) => g.id === "ui-kit-button").title,
    "UI Kit/Data Input/Button",
  );
  assert.equal(
    groups.find((g) => g.id === "data-viz-area-chart").title,
    "Data Viz/Cartesian Charts/Area Chart",
  );
});
test("workshop builds only ignored CSS/site outputs and uses the canonical protocol producer", () => {
  assert(
    manifest.scripts["storybook:prepare"].includes(
      "packages/semantic-contracts/scripts/protocol.mjs",
    ),
  );
  assert.equal(
    manifest.scripts["storybook:css"],
    "node .storybook/compile-css.mjs",
  );
  assert.equal(stylesheetEntry(), "components-only.entry.css");
  assert.equal(stylesheetEntry("styles"), "tailwind-entry.css");
  assert.throws(() => stylesheetEntry("invalid"), /UI_STORYBOOK_CSS/);
  assert(!existsSync(path.join(root, ".storybook/workshop.entry.css")));
  assert(
    read(".storybook/compile-css.mjs").includes(
      "../../.storybook/.generated/ui.css",
    ),
  );
  assert(read(".storybook/compile-css.mjs").includes("verifyWorkshopCss"));
  assert(manifest.scripts["storybook:prepare"].includes("storybook:catalogue"));
  assert(manifest.scripts["storybook:css:watch"].includes("--watch"));
  assert(read(".storybook/compile-css.mjs").includes("--watch=always"));
  assert(read(".gitignore").includes(".storybook/.generated/"));
  assert(read(".gitignore").includes("storybook-static/"));
  assert(
    read(".storybook/providers.tsx").includes(
      "@plugmatica/i18n/catalogs/common/en-GB.json",
    ),
  );
});

test("static index gate requires all examples and component Docs pages, and rejects obsolete playgrounds", () => {
  const groups = collectCatalogue(root);
  const expected = workshopExpectedEntries(groups);
  const titles = Object.fromEntries(
    groups.flatMap((group) => [
      [`${group.id}--docs`, group.title],
      ...group.demos.map((d) => [d.id, group.title]),
    ]),
  );
  const entries = Object.fromEntries(
    Object.entries(expected).map(([id, type]) => [
      id,
      { type, title: titles[id] },
    ]),
  );
  const count = groups.reduce((n, g) => n + g.demos.length, 0);
  assert.deepEqual(verifyWorkshopIndex({ entries }, groups), {
    stories: count,
    docs: groups.length,
    demos: count,
  });
  for (const id of Object.keys(expected)) {
    const missing = { ...entries };
    delete missing[id];
    assert.throws(
      () => verifyWorkshopIndex({ entries: missing }, groups),
      /Missing indexed (story|docs)/,
      id,
    );
  }
  assert.throws(
    () =>
      verifyWorkshopIndex(
        {
          entries: {
            ...entries,
            "ui-kit-button--docs": { type: "docs", title: "UI Kit/Button" },
          },
        },
        groups,
      ),
    /Wrong category/,
  );
  assert.throws(
    () =>
      verifyWorkshopIndex(
        { entries: { ...entries, "stale-demo": { type: "story" } } },
        groups,
      ),
    /Unexpected indexed/,
  );
  assert.throws(
    () =>
      verifyWorkshopIndex(
        {
          entries: {
            ...entries,
            "ui-kit-button--playground": {
              type: "story",
              title: "UI Kit/Data Input/Button",
            },
          },
        },
        groups,
      ),
    /Unexpected indexed/,
  );
  assert.throws(
    () =>
      verifyWorkshopIndex(
        { entries: { ...entries, "ui-kit-button--docs": { type: "story" } } },
        groups,
      ),
    /Missing indexed docs/,
  );
});

test("workshop JSX runtime is explicit and its tsconfig is discoverable", () => {
  assert.equal(
    JSON.parse(read("tsconfig.json")).extends,
    "./tsconfig.storybook.json",
  );
  assert.equal(
    JSON.parse(read("tsconfig.storybook.json")).extends,
    "./tsconfig.base.json",
  );
  assert.equal(
    JSON.parse(read("tsconfig.base.json")).compilerOptions.jsx,
    "react-jsx",
  );
  assert.match(
    read(".storybook/main.ts"),
    /esbuild:\s*\{\s*jsx:\s*"automatic",\s*jsxImportSource:\s*"react"\s*\}/,
  );
});

test("shared workshop providers mirror the real UI host and keep automatic JSX", () => {
  const preview = read(".storybook/preview.tsx");
  const providers = read(".storybook/providers.tsx");
  assert.match(
    preview,
    /<WorkshopProviders>[\s\S]*\{children\}[\s\S]*<\/WorkshopProviders>/,
  );
  assert.match(preview, /decorators:[\s\S]*<WorkshopFrame[\s\S]*<Story \/>/);
  assert.match(
    providers,
    /import \{ TooltipProvider \} from "@plugmatica\/ui-kit"/,
  );
  assert.match(
    providers,
    /<I18nProvider registry=\{registry\}>\s*<TooltipProvider>\{children\}<\/TooltipProvider>/,
  );
  assert.equal((providers.match(/<TooltipProvider>/g) ?? []).length, 1);
  assert(
    manifest.scripts["storybook:check:installed"].includes(
      ".storybook/providers-render.test.mjs",
    ),
  );
  assert(
    manifest.scripts["storybook:verify"].includes("storybook:check:installed"),
  );
  assert(
    read(".github/workflows/verify.yml").includes("pnpm storybook:verify"),
  );
});

test("visual-only configuration removes native argument panels and unnecessary docgen", () => {
  const config = read(".storybook/main.ts");
  const features = config.match(/features: \{([^}]+)\}/)?.[1];
  assert(features, "Missing workshop feature configuration");
  for (const name of [
    "controls",
    "actions",
    "interactions",
    "sidebarOnboardingChecklist",
    "menuOnboardingChecklist",
  ]) {
    assert.match(features, new RegExp(`\\b${name}:\\s*false\\b`));
  }
  assert.match(read(".storybook/main.ts"), /reactDocgen: false/);
  assert.match(read(".storybook/preview.tsx"), /tags: \["autodocs"\]/);
  assert.match(
    read(".storybook/preview.tsx"),
    /\bcontrols:\s*\{\s*disable:\s*true\s*,?\s*\},\s*actions:\s*\{\s*disable:\s*true\s*,?\s*\},\s*interactions:\s*\{\s*disable:\s*true\s*,?\s*\}/,
  );
  assert.match(
    read(".storybook/preview.tsx"),
    /\btoolbar:\s*\{\s*icon:\s*"paintbrush"/,
  );
  assert(
    !JSON.parse(read("tsconfig.storybook.json")).include.includes(
      "stories/**/*.tsx",
    ),
  );
  assert(!existsSync(path.join(root, ".storybook/workshop.entry.css")));
  const storyDir = path.join(root, "stories");
  assert(
    !existsSync(storyDir) ||
      !readdirSync(storyDir).some((file) => file.endsWith(".stories.tsx")),
    "Handwritten stories are not part of the generated catalogue",
  );
});

test("only read-only API and highlighted complete source panels are registered", () => {
  const manager = read(".storybook/example-manager.ts");
  assert.deepEqual(
    [...manager.matchAll(/title: "([^"\n]+)"/g)].map((m) => m[1]),
    ["Code", "API"],
  );
  const panels = read(".storybook/example-panels.tsx");
  assert.match(
    panels,
    /useParameter<Source\s*\|\s*undefined>\(\s*"plugmaticaExample"\s*,\s*undefined\s*,?\s*\)/,
  );
  assert.match(
    panels,
    /useParameter<Api\s*\|\s*undefined>\(\s*"plugmaticaApi"\s*,\s*undefined\s*,?\s*\)/,
  );
  assert.match(panels, /<ApiReference\s+contracts=\{api\.contracts\}\s*\/>/);
  assert.match(
    panels,
    /<SyntaxHighlighter\s+language="tsx"\s+format=\{false\}\s+showLineNumbers(?=\s|>)[^>]*>\s*\{source\.code\}\s*<\/SyntaxHighlighter>/,
  );
  assert.match(panels, /navigator.clipboard.writeText\(source.code\)/);
  assert.doesNotMatch(
    panels,
    /\b(?:useArgs|useArgTypes|updateArgs|resetArgs|livePropRows|PropEditor)\b|<(?:input|select|textarea)\b/,
  );
  assert.doesNotMatch(
    read(".storybook/ApiReference.tsx"),
    /<(?:input|select|textarea)\b|onChange=/,
  );
  assert.match(
    read(".storybook/ApiReference.tsx"),
    /Read-only public TypeScript prop contracts/,
  );
});

test("static output requires disabled features in the real manager/iframe configuration format", () => {
  const features = {
    controls: false,
    actions: false,
    interactions: false,
    sidebarOnboardingChecklist: false,
    menuOnboardingChecklist: false,
    viewport: true,
  };
  for (const assignment of ["window.FEATURES", "window['FEATURES']"]) {
    const html = (value) =>
      `<script>${assignment} = ${JSON.stringify(value)};</script>`;
    assert.deepEqual(verifyVisualFeatures(html(features)), features);
    for (const name of [
      "controls",
      "actions",
      "interactions",
      "sidebarOnboardingChecklist",
      "menuOnboardingChecklist",
    ]) {
      assert.throws(
        () => verifyVisualFeatures(html({ ...features, [name]: true })),
        new RegExp(name),
      );
      const missing = { ...features };
      delete missing[name];
      assert.throws(
        () => verifyVisualFeatures(html(missing)),
        new RegExp(name),
      );
    }
  }
  assert.throws(
    () => verifyVisualFeatures("<html/>"),
    /Missing Storybook FEATURES/,
  );
});

test("early cascade declaration prevents real owner CSS side effects from outranking components", () => {
  const stepper = read(
    "packages/ui-kit/src/components/navigation/stepper/Stepper.css",
  );
  const kbd = read("packages/ui-kit/src/components/ui/kbd/Kbd.css");
  for (const file of [
    "navigation/stepper/Stepper.tsx",
    "navigation/stepper/index.ts",
    "ui/kbd/Kbd.tsx",
    "ui/kbd/index.ts",
    "ui/calendar/index.ts",
  ]) {
    assert.doesNotMatch(
      read(`packages/ui-kit/src/components/${file}`),
      /import ["'].*\.css["']/,
    );
  }
  const canonicalOrder =
    "@layer properties; @layer theme, base, components, utilities;";
  const bad = firstSeenLayers(stepper, kbd, canonicalOrder);
  assert(
    bad.indexOf("components") < bad.indexOf("base"),
    "Negative control: late layer order cannot undo an earlier components layer",
  );
  const declaration = verifyPreviewHead(read(".storybook/preview-head.html"));
  assert.deepEqual(
    firstSeenLayers(declaration, stepper, kbd, canonicalOrder),
    expectedLayers,
  );
  assert.throws(
    () => verifyPreviewHead("<style>@layer components, base;</style>"),
    /Missing early/,
  );
  const preview = read(".storybook/preview.tsx");
  assert(
    preview.indexOf('import "./.generated/ui.css"') <
      preview.indexOf('from "./providers"'),
  );
});

test("CSS verification requires component styles and tokens, not demo utilities, and rejects raw Tailwind", () => {
  const parts = [
    ".pm-btn{display:inline-flex}",
    ".pm-btn[data-variant=solid]{background-color:hsl(var(--btn-accent))}",
    ":root{--pm-btn-height-md:32px}",
    '[data-theme="light"]{--pm-background:0 0% 100%}',
    '[data-theme="dark"]{--pm-background:0 0% 0%}',
    ".pm-stack{display:flex}",
    ".pm-stack[data-gap=md]{gap:var(--pm-stack-gap-md)}",
    ".pm-grid{display:grid}",
  ];
  const componentCss = parts.join("\n");
  const legacyUtilities = "\n.gap-6{gap:24px}\n.flex{display:flex}";
  assert(verifyWorkshopCss(componentCss));
  assert(verifyWorkshopCss(componentCss + legacyUtilities));
  for (let i = 0; i < parts.length; i++) {
    const incompleteCss = parts.filter((_, j) => i !== j).join("\n");
    assert.throws(
      () => verifyWorkshopCss(incompleteCss),
      /Missing compiled workshop CSS/,
    );
    assert.throws(
      () => verifyWorkshopCss(incompleteCss + legacyUtilities),
      /Missing compiled workshop CSS/,
    );
  }
  assert.throws(
    () => verifyWorkshopCss(componentCss + "\n@apply flex;"),
    /Uncompiled Tailwind/,
  );
});

test("catalogue regeneration rejects missing and duplicate markers and removes only generated stale wrappers", () => {
  const base = mkdtempSync(path.join(os.tmpdir(), "workshop-catalogue-"));
  const put = (relative, source) => {
    const file = path.join(base, relative);
    mkdirSync(path.dirname(file), { recursive: true });
    writeFileSync(file, source);
  };
  const guide = (id) =>
    `---\ntitle: Example\ncategory: Data Input\n---\nOwner prose.\n{{ src: "example/demo/${id}" title: "Example" description: "Local state" }}\n<!-- AUTO_PROPS -->\nMore guidance.\n`;
  const demo = "export default function Demo(){return null;}";
  try {
    for (const owner of ["ui-kit", "data-viz"]) {
      put(`packages/${owner}/src/components/example/index.md`, guide("basic"));
      put(`packages/${owner}/src/components/example/demo/basic.tsx`, demo);
    }
    put(
      "packages/graph/src/demo/canvas-controls.tsx",
      "export function GraphCanvasControlsDemo(){return null;}",
    );
    put("packages/graph/README.md", "# Graph\n\nOwner guidance.");
    generateCatalogue(base, fixtureReferences);
    const generated = path.join(
      base,
      ".storybook/.generated/stories/ui-kit/example/component.stories.tsx",
    );
    const old = readFileSync(generated, "utf8");
    put(
      "packages/ui-kit/src/components/example/index.md",
      guide("basic").replace("category: Data Input\n", ""),
    );
    assert.throws(
      () => generateCatalogue(base, fixtureReferences),
      /Expected guide category/,
    );
    assert.equal(readFileSync(generated, "utf8"), old);
    put(
      "packages/ui-kit/src/components/example/index.md",
      guide("basic").replace("category: Data Input", "category: Feedback"),
    );
    generateCatalogue(base, fixtureReferences);
    assert.match(
      readFileSync(generated, "utf8"),
      /title: "UI Kit\/Feedback\/Example", id: "ui-kit-example"/,
    );
    put("packages/ui-kit/src/components/example/index.md", guide("basic"));
    generateCatalogue(base, fixtureReferences);
    assert.equal(readFileSync(generated, "utf8"), old);
    put(
      "packages/ui-kit/src/components/example/index.md",
      guide("basic").replace("<!-- AUTO_PROPS -->", ""),
    );
    assert.throws(
      () => generateCatalogue(base, fixtureReferences),
      /Missing AUTO_PROPS/,
    );
    assert.equal(readFileSync(generated, "utf8"), old);
    put("packages/ui-kit/src/components/example/index.md", guide("basic"));
    put("packages/ui-kit/src/components/example/index.md", guide("missing"));
    assert.throws(
      () => generateCatalogue(base, fixtureReferences),
      /Missing demo/,
    );
    assert.equal(readFileSync(generated, "utf8"), old);
    put(
      "packages/ui-kit/src/components/example/index.md",
      guide("basic") + guide("basic").split("---\n").at(-1),
    );
    assert.throws(
      () => generateCatalogue(base, fixtureReferences),
      /Duplicate demo reference/,
    );
    put("packages/ui-kit/src/components/example/index.md", guide("basic"));
    put("packages/ui-kit/src/components/example/demo/orphan.tsx", demo);
    assert.throws(
      () => generateCatalogue(base, fixtureReferences),
      /Unreferenced ui-kit demos/,
    );
    unlinkSync(
      path.join(base, "packages/ui-kit/src/components/example/demo/orphan.tsx"),
    );
    put(".storybook/.generated/stories/stale.stories.tsx", old);
    generateCatalogue(base, fixtureReferences);
    assert(
      !existsSync(
        path.join(base, ".storybook/.generated/stories/stale.stories.tsx"),
      ),
    );
    put(".storybook/.generated/stories/author-notes.txt", "Do not delete");
    assert.throws(
      () => generateCatalogue(base, fixtureReferences),
      /Unexpected file/,
    );
    assert.equal(
      readFileSync(
        path.join(base, ".storybook/.generated/stories/author-notes.txt"),
        "utf8",
      ),
      "Do not delete",
    );
  } finally {
    rmSync(base, { recursive: true, force: true });
  }
});
