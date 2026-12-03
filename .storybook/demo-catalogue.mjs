// UI-local projection of the existing component guide/demo contract. The
// authored modules stay in their owners; generated CSF only imports them.
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { collectApiReferences } from "./api-reference.mjs";

export const root = fileURLToPath(new URL("../", import.meta.url));
const notice = "// Generated from owner demo metadata. Do not edit.";
const posix = (value) => value.split(path.sep).join("/");
const slug = (value) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
const pascal = (value) =>
  value
    .split(/[^a-zA-Z0-9]+/)
    .filter(Boolean)
    .map((s) => s[0].toUpperCase() + s.slice(1))
    .join("");
const titleCase = (value) =>
  value
    .split(/[-_]+/)
    .map((s) => s[0].toUpperCase() + s.slice(1))
    .join(" ");
function walk(directory) {
  return fs
    .readdirSync(directory, { withFileTypes: true })
    .sort((a, b) => a.name.localeCompare(b.name, "en"))
    .flatMap((entry) => {
      const file = path.join(directory, entry.name);
      assert(
        !entry.isSymbolicLink(),
        `Unexpected demo source symlink: ${file}`,
      );
      if (entry.isDirectory())
        return entry.name.startsWith("REMOVE_") ? [] : walk(file);
      return entry.isFile() ? [file] : [];
    });
}
// These are only naming/family exceptions, not a second component inventory.
// The normal component name comes from the guide title. Multi-component guides
// expose additional real exports, never dummy components or synthetic props.
const guideBindings = Object.freeze({
  "extension-host": {
    component: "ExtensionFieldHost",
    entry: "@plugmatica/ui-kit/host",
    related: [
      "ExtensionSlotContainer",
      "ExtensionSlot",
      "ExtensionPanelHost",
      "ExtensionActionStrip",
      "ExtensionTabsHost",
      "ExtensionSettingsSectionHost",
      "ExtensionBoundary",
      "ExtensionLoadingState",
      "ExtensionErrorState",
      "CustomExtensionSurface",
    ],
  },
  "layout/resizable": {
    component: "ResizablePanelGroup",
    related: ["ResizablePanel", "ResizableHandle"],
  },
  "ui/kbd": { component: "Kbd" },
  "ui/icons": { component: "Icon" },
  "ui/typography": { component: "Text" },
  "ui/radio": { component: "RadioGroup", related: ["Radio"] },
  "ui/input": {
    component: "Input",
    related: ["NumberInput", "OtpInput", "PasswordInput", "SearchInput"],
  },
  "ui/button": { component: "Button", related: ["CopyButton"] },
  "ui/date-picker": {
    component: "DatePicker",
    related: ["DateTimePicker", "RangePicker"],
  },
  "ui/time-picker": { component: "TimePicker", related: ["TimeRangePicker"] },
  "layout/stack": { component: "Stack", related: ["HStack"] },
  "overlay/toast": {
    component: "Toast",
    related: ["AppToastProvider", "ToastProvider", "ToastViewport"],
  },
  "ui/tooltip": { component: "Tooltip", related: ["TooltipProvider"] },
  form: {
    component: "Form",
    related: [
      "Form.Wizard",
      "Form.Step",
      "Form.Fields",
      "Form.Actions",
      "Form.Input",
      "Form.Select",
      "Form.Checkbox",
    ],
  },
});
function readGuide(text, guide) {
  const front = text.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
  assert(front, `Expected guide frontmatter: ${guide}`);
  const field = (name) =>
    front[1]
      .match(new RegExp(`^${name}:\\s*(.+)$`, "m"))?.[1]
      .trim()
      .replace(/^["']|["']$/g, "") ?? "";
  const title = field("title");
  assert(
    title && !title.includes("/"),
    `Expected component guide title: ${guide}`,
  );
  const category = field("category");
  assert(
    category && !category.includes("/"),
    `Expected guide category: ${guide}`,
  );
  return {
    title,
    category,
    subtitle: field("description"),
    body: text.slice(front[0].length),
  };
}
function componentGroups(base, owner, label) {
  const components = path.join(base, "packages", owner, "src/components");
  const files = walk(components);
  const available = new Set(
    files
      .filter((file) => /\/demo\/.+\.tsx$/.test(posix(file)))
      .map((file) => posix(path.relative(components, file)).slice(0, -4)),
  );
  const used = new Set();
  const groups = [];
  for (const guide of files.filter(
    (file) => path.basename(file) === "index.md",
  )) {
    const { title, category, subtitle, body } = readGuide(
      fs.readFileSync(guide, "utf8"),
      guide,
    );
    const componentPath = posix(path.relative(components, path.dirname(guide)));
    const binding =
      owner === "ui-kit" ? guideBindings[componentPath] : undefined;
    const component = binding?.component ?? title.replace(/[^a-zA-Z0-9]/g, "");
    assert(
      /^[A-Z][a-zA-Z0-9]*$/.test(component),
      `Unresolved component binding in ${guide}`,
    );
    // Preserve all existing demo and Docs IDs, including Area Chart.
    const displayName =
      owner === "data-viz" && componentPath === "area-chart"
        ? "Area Chart"
        : title;
    const group = {
      title: `${label}/${category}/${displayName}`,
      stableTitle: `${label}/${displayName}`,
      category,
      subtitle,
      component,
      entry: binding?.entry ?? `@plugmatica/${owner}`,
      related: binding?.related ?? [],
      guide: posix(path.relative(base, guide)),
      file: `${owner}/${componentPath}/component.stories.tsx`,
      demos: [],
      sections: [],
    };
    let prose = [];
    const flush = () => {
      const value = prose.join("\n").trim();
      if (value) group.sections.push({ kind: "markdown", value });
      prose = [];
    };
    let propsCount = 0;
    // Preserve the existing guide order. Each marker becomes a native Docs
    // block. The authored Markdown and original demo source remain canonical.
    for (const line of body.split(/\r?\n/)) {
      const markerMatch = line.match(/^\{\{([^}]+)\}\}\s*$/);
      const marker = markerMatch
        ? Object.fromEntries(
            [...markerMatch[1].matchAll(/([\w-]+)\s*:\s*"([^"]*)"/g)].map(
              (pair) => [pair[1], pair[2]],
            ),
          )
        : undefined;
      if (marker?.src) {
        assert(
          available.has(marker.src),
          `Missing demo ${owner}/${marker.src} in ${guide}`,
        );
        assert(
          !used.has(marker.src),
          `Duplicate demo reference ${owner}/${marker.src}`,
        );
        if (owner === "ui-kit")
          assert(
            marker.title?.trim() && marker.description?.trim(),
            `Missing demo metadata ${owner}/${marker.src}`,
          );
        used.add(marker.src);
        const absolute = path.join(components, `${marker.src}.tsx`);
        assert(
          /\bexport\s+default\b/.test(fs.readFileSync(absolute, "utf8")),
          `Expected default demo export: ${absolute}`,
        );
        const demo = {
          source: posix(path.relative(base, absolute)),
          exportName: "default",
          name: marker.title?.trim() || titleCase(path.basename(marker.src)),
          description: marker.description ?? "",
          key: `Demo${pascal(marker.src)}`,
        };
        group.demos.push(demo);
        flush();
        group.sections.push({ kind: "demo", key: demo.key });
      } else if (line.trim() === "<!-- AUTO_PROPS -->") {
        flush();
        group.sections.push({ kind: "props" });
        propsCount++;
      } else if (line.trim() === "<!-- AUTO_ICON_GALLERY -->") {
        flush();
        group.sections.push({
          kind: "markdown",
          value:
            "*The complete searchable icon gallery is generated by the versioned public documentation site. The existing interactive Icon examples are below.*",
        });
      } else prose.push(line);
    }
    flush();
    assert(propsCount <= 1, `Duplicate AUTO_PROPS marker: ${guide}`);
    assert(
      propsCount === 1 ||
        (owner === "ui-kit" && componentPath === "extension-host"),
      `Missing AUTO_PROPS marker: ${guide}`,
    );
    // Host-only guide has no AUTO_PROPS marker by design. Its private workshop
    // can still expose the host component's inferred props, without changing it.
    if (!propsCount) group.sections.push({ kind: "props" });
    assert(group.demos.length, `No demo markers in ${guide}`);
    groups.push(group);
  }
  assert.deepEqual(
    [...available].filter((id) => !used.has(id)),
    [],
    `Unreferenced ${owner} demos`,
  );
  return groups;
}
// Graph has package-level guidance rather than per-component index.md files.
// Only its five existing scenario ownership relationships require a mapping.
const graphBindings = Object.freeze({
  "canvas-controls": "GraphCanvas",
  "theme-tokens": "GraphCanvas",
  "edge-actions": "GraphEdgeOverlay",
  "node-port-actions": "GraphNodeShell",
  "workspace-sheets": "GraphWorkspace",
});
function graphGroups(base) {
  const directory = path.join(base, "packages/graph/src/demo");
  const groups = new Map();
  for (const file of walk(directory).filter((file) => file.endsWith(".tsx"))) {
    const stem = path.basename(file, ".tsx");
    const component = graphBindings[stem];
    assert(component, `Assign Graph owner demo to its component: ${stem}`);
    const exportName = `Graph${pascal(stem)}Demo`;
    const source = fs.readFileSync(file, "utf8");
    assert(
      new RegExp(`\\bexport\\s+function\\s+${exportName}\\b`).test(source),
      `Expected named Graph demo export: ${file}`,
    );
    if (!groups.has(component)) {
      const title =
        component === "GraphCanvas"
          ? "Canvas"
          : component === "GraphWorkspace"
            ? "Workspace"
            : component === "GraphEdgeOverlay"
              ? "Edge Overlay"
              : "Node Shell";
      const sections = [];
      if (component === "GraphCanvas")
        sections.push({
          kind: "markdown",
          value: fs
            .readFileSync(path.join(base, "packages/graph/README.md"), "utf8")
            .replace(/^# [^\n]+\n/, "")
            .trim(),
        });
      sections.push(
        { kind: "markdown", value: "### API reference" },
        { kind: "props" },
        { kind: "markdown", value: "### Examples" },
      );
      groups.set(component, {
        title: `Graph/${title}`,
        subtitle: "",
        component,
        entry: "@plugmatica/graph",
        related: [],
        guide: "packages/graph/README.md",
        file: `graph/${component}.stories.tsx`,
        demos: [],
        sections,
      });
    }
    const group = groups.get(component);
    const demo = {
      source: posix(path.relative(base, file)),
      exportName,
      name: titleCase(stem),
      description: "",
      key: `Demo${pascal(stem)}`,
    };
    group.demos.push(demo);
    group.sections.push({ kind: "demo", key: demo.key });
  }
  return [...groups.values()];
}
export function collectCatalogue(base = root) {
  const groups = [
    ...componentGroups(base, "ui-kit", "UI Kit"),
    ...componentGroups(base, "data-viz", "Data Viz"),
    ...graphGroups(base),
  ];
  const ids = new Set();
  const titles = new Set();
  for (const group of groups) {
    const id = slug(group.stableTitle ?? group.title);
    assert(
      !groups.some(
        (other) =>
          other !== group && slug(other.stableTitle ?? other.title) === id,
      ),
      `Duplicate stable group ID ${id}`,
    );
    assert(id && !titles.has(id), `Duplicate story group ${group.title}`);
    titles.add(id);
    assert(group.demos.length, `Empty demo group ${group.title}`);
    group.id = id;
    for (const demo of group.demos) {
      demo.id = `${id}--${demo.key.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase()}`;
      assert(!ids.has(demo.id), `Duplicate story ID ${demo.id}`);
      ids.add(demo.id);
    }
  }
  return groups;
}
export function renderGroup(group, base = root, contracts) {
  // Tests of source discovery inject a fixture; production generation always
  // supplies the actual TypeScript contracts from collectApiReferences.
  assert(contracts?.length, `Missing API contracts for ${group.title}`);
  const destination = path.join(
    base,
    ".storybook/.generated/stories",
    group.file,
  );
  const relativeTo = (target) =>
    posix(path.relative(path.dirname(destination), path.join(base, target)));
  const imports = group.demos.flatMap((demo, index) => {
    const relative = relativeTo(demo.source);
    return [
      demo.exportName === "default"
        ? `import Example${index} from ${JSON.stringify(relative.replace(/\.tsx$/, ""))};`
        : `import { ${demo.exportName} as Example${index} } from ${JSON.stringify(relative.replace(/\.tsx$/, ""))};`,
      `import Example${index}Source from ${JSON.stringify(relative + "?raw")};`,
    ];
  });
  const page = ["<Title />", "<Subtitle />"];
  const importedComponents = [
    ...new Set([
      group.component,
      ...group.related.map((name) => name.split(".")[0]),
    ]),
  ];
  const subcomponents = group.related
    .map((name) =>
      name.includes(".") ? `${JSON.stringify(name)}: ${name}` : name,
    )
    .join(", ");
  for (const section of group.sections) {
    if (section.kind === "markdown")
      page.push(`<Markdown>{${JSON.stringify(section.value)}}</Markdown>`);
    else if (section.kind === "props")
      page.push(`<ApiReference contracts={apiContracts} />`);
    else if (section.kind === "demo") {
      const demo = group.demos.find((d) => d.key === section.key);
      assert(demo, `Missing Docs scenario ${section.key}`);
      page.push(
        `<Markdown>{${JSON.stringify(`#### ${demo.name}${demo.description ? "\n\n" + demo.description : ""}`)}}</Markdown>`,
        `<Canvas of={${demo.key}} sourceState="hidden" />`,
      );
    }
  }
  // Stories always mount the original authored demo, without Storybook args.
  // A single raw import feeds both the manager Code panel and Docs source.
  // Keep real component bindings for documentation, never for prop editing.
  return [
    notice,
    'import type { StoryObj } from "@storybook/react-vite";',
    'import { Title, Subtitle, Markdown, Canvas } from "@storybook/addon-docs/blocks";',
    `import { ApiReference } from ${JSON.stringify(relativeTo(".storybook/ApiReference"))};`,
    `import { ${importedComponents.join(", ")} } from ${JSON.stringify(group.entry)};`,
    ...imports,
    `const apiContracts = ${JSON.stringify(contracts)};`,
    `const meta = { title: ${JSON.stringify(group.title)}, id: ${JSON.stringify(group.id)}, tags: ["autodocs"], component: ${group.component},${group.related.length ? ` subcomponents: { ${subcomponents} },` : ""} parameters: { plugmaticaApi: { contracts: apiContracts }, docs: { subtitle: ${JSON.stringify(group.subtitle)}, page: () => (<>\n${page.map((s) => `  ${s}`).join("\n")}\n</>) } } };`,
    "export default meta;",
    "type Story = StoryObj;",
    ...group.demos.map(
      (demo, index) =>
        `export const ${demo.key}: Story = { name: ${JSON.stringify(demo.name)}, render: () => <Example${index} />, parameters: { plugmaticaExample: { path: ${JSON.stringify(demo.source)}, code: Example${index}Source }, docs: { description: { story: ${JSON.stringify(demo.description)} }, source: { code: Example${index}Source, type: "code", language: "tsx" } } } };`,
    ),
    "",
  ].join("\n");
}
function assertSafeDirectory(directory) {
  if (fs.existsSync(directory))
    assert(
      fs.lstatSync(directory).isDirectory() &&
        !fs.lstatSync(directory).isSymbolicLink(),
      `Not a real generated directory: ${directory}`,
    );
}
export function generateCatalogue(
  base = root,
  extractReferences = collectApiReferences,
) {
  const output = path.join(base, ".storybook/.generated/stories");
  const groups = collectCatalogue(base);
  const references = extractReferences(base, groups);
  const desired = new Map(
    groups.map((group) => [
      path.join(output, group.file),
      renderGroup(group, base, references.get(group.id)),
    ]),
  );
  assertSafeDirectory(path.join(base, ".storybook"));
  assertSafeDirectory(path.dirname(output));
  assertSafeDirectory(output);
  const previous = fs.existsSync(output) ? walk(output) : [];
  // Never delete or overwrite an authored file in this ignored directory.
  for (const file of previous)
    assert(
      file.endsWith(".stories.tsx") &&
        fs.readFileSync(file, "utf8").startsWith(notice),
      `Unexpected file in generated story directory: ${file}`,
    );
  for (const [file, source] of desired) {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    if (!fs.existsSync(file) || fs.readFileSync(file, "utf8") !== source)
      fs.writeFileSync(file, source);
  }
  for (const file of previous) if (!desired.has(file)) fs.unlinkSync(file);
  console.log(
    `Storybook catalogue: ${groups.length} component groups, ${groups.reduce((n, g) => n + g.demos.length, 0)} owner demos. Generated component Docs and wrappers only.`,
  );
  return groups;
}
if (
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
)
  generateCatalogue();
