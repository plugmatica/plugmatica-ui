/** Copy only the canonical example source and its explicit host fixture into an
 * ordinary npm consumer. Never alias any public package to its owner source. */
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { collectCatalogue, root } from "../../.storybook/demo-catalogue.mjs";

const here = fileURLToPath(new URL("./", import.meta.url));
export const modes = Object.freeze(["components", "styles"]);
export const themes = Object.freeze(["light", "dark"]);
// JSON serialization quotes strings, but does not escape HTML delimiters or
// Unicode line separators. Escape these too when emitting executable source.
// Keep this separate from ordinary JSON data serialization.
export function javascriptString(value) {
  assert.equal(typeof value, "string");
  return JSON.stringify(value).replace(
    /[<>\u2028\u2029]/g,
    (character) => `\\u${character.charCodeAt(0).toString(16).padStart(4, "0")}`,
  );
}
export function prepareCatalogue(project, repository = root) {
  const demos = collectCatalogue(repository).flatMap((group) => group.demos);
  assert(demos.length > 0, "Empty standalone catalogue");
  assert.equal(
    new Set(demos.map((demo) => demo.id)).size,
    demos.length,
    "Duplicate standalone demo ID",
  );
  const folder = path.join(project, "catalogue");
  fs.mkdirSync(folder);
  const copy = (relative) => {
    const input = path.join(repository, relative);
    assert(
      fs.lstatSync(input).isFile(),
      `Invalid catalogue input: ${relative}`,
    );
    const target = path.join(folder, "sources", relative);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.copyFileSync(input, target);
  };
  for (const demo of demos) copy(demo.source);
  copy("packages/ui-kit/src/demo-support/DemoExtensionHost.tsx");
  fs.copyFileSync(
    path.join(repository, ".storybook/providers.tsx"),
    path.join(folder, "providers.tsx"),
  );
  fs.copyFileSync(
    path.join(here, "consumer-main.tsx"),
    path.join(folder, "main.tsx"),
  );
  const entries = demos.map((demo) => {
    const specifier = javascriptString(
      `./sources/${demo.source.replace(/\.tsx$/, "")}`,
    );
    assert(/^(?:default|[A-Za-z_$][\w$]*)$/.test(demo.exportName));
    return `  ${javascriptString(demo.id)}: () => import(${specifier}).then(m => ({ default: m.${demo.exportName} })),`;
  });
  fs.writeFileSync(
    path.join(folder, "entries.ts"),
    `// Generated; every component is imported from the installed packages.\nimport type { ComponentType } from "react";\nexport const demos: Record<string, () => Promise<{ default: ComponentType }>> = {\n${entries.join("\n")}\n};\n`,
  );
  // Each mode is a separate Vite build and document. No shared CSS chunk can
  // accidentally supply the other mode's reset.
  for (const mode of modes) {
    fs.writeFileSync(
      path.join(folder, `${mode}.tsx`),
      `import "@plugmatica/ui-kit/${mode}.css";\nimport "@xyflow/react/dist/style.css";\nimport "@plugmatica/graph/styles.css";\nimport { startCatalogue } from "./main";\nstartCatalogue(${javascriptString(mode)});\n`,
    );
    fs.writeFileSync(
      path.join(project, `catalogue-${mode}.html`),
      `<!doctype html><html lang="en-GB" data-theme="light"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Standalone catalogue: ${mode}</title><style>@layer properties, theme, base, components, utilities; body { margin: 0; background: hsl(var(--pm-background)); color: hsl(var(--pm-foreground)); font: var(--pm-text-md)/1.5 var(--pm-font-sans); } #catalogue-root { padding: 16px; min-width: 0; }</style></head><body><div id="catalogue-root"></div><script type="module" src="/catalogue/${mode}.tsx"></script></body></html>\n`,
    );
  }
  fs.writeFileSync(
    path.join(project, "tsconfig.catalogue.json"),
    JSON.stringify(
      {
        extends: "./tsconfig.json",
        include: ["catalogue/**/*.ts", "catalogue/**/*.tsx"],
      },
      null,
      2,
    ) + "\n",
  );
  fs.writeFileSync(
    path.join(project, "vite.catalogue.config.ts"),
    `import react from "@vitejs/plugin-react";\nimport { defineConfig } from "vite";\nimport { resolve } from "node:path";\nconst mode = process.env.PM_CATALOGUE_MODE;\nif (mode !== "components" && mode !== "styles") throw new Error("PM_CATALOGUE_MODE required");\nexport default defineConfig({ base: "./", plugins: [react()], build: { outDir: "catalogue-dist/" + mode, emptyOutDir: true, rollupOptions: { input: resolve(process.cwd(), "catalogue-" + mode + ".html") } } });\n`,
  );
  return demos.map(({ id, source, exportName }) => ({
    id,
    source,
    exportName,
  }));
}
