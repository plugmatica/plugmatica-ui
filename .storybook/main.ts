import { fileURLToPath } from "node:url";
import type { StorybookConfig } from "@storybook/react-vite";
import { sourceEntries } from "./source-entries.mjs";

const config: StorybookConfig = {
  framework: { name: "@storybook/react-vite", options: {} },
  // The owner guides/demos are the only story source. Keep Docs and visual
  // tools, but do not register the three argument/testing panels in SB 10.
  stories: ["./.generated/stories/**/*.stories.tsx"],
  addons: ["@storybook/addon-docs"],
  core: { disableTelemetry: true },
  features: {
    controls: false,
    actions: false,
    interactions: false,
    sidebarOnboardingChecklist: false,
    menuOnboardingChecklist: false,
  },
  // The API reference is generated from public TS declarations. No docgen
  // metadata or second prop model is needed in the visual workshop.
  typescript: { reactDocgen: false },
  async viteFinal(config) {
    const { mergeConfig } = await import("vite");
    return mergeConfig(config, {
      // The workshop and owner source use the automatic JSX runtime. Keep
      // Vite's transform explicit rather than relying on per-file discovery
      // of the typecheck-only tsconfig.storybook.json.
      esbuild: { jsx: "automatic", jsxImportSource: "react" },
      resolve: {
        alias: Object.entries(sourceEntries).map(([name, relative]) => ({
          // Exact match: package-root aliases must not swallow /host,
          // /semantic, /core or the real i18n JSON catalog export.
          find: new RegExp(`^${name}$`),
          replacement: fileURLToPath(new URL(`../${relative}`, import.meta.url)),
        })),
        dedupe: ["react", "react-dom", "react-hook-form", "@xyflow/react"],
      },
      optimizeDeps: {
        exclude: Object.keys(sourceEntries),
      },
    });
  },
};
export default config;
