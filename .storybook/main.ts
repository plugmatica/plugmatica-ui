import { fileURLToPath } from "node:url";
import type { StorybookConfig } from "@storybook/react-vite";
import { sourceEntries } from "./source-entries.mjs";

type RollupWarning = {
  code?: string;
  id?: string;
  pos?: number;
  message: string;
};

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

    const mergedConfig = mergeConfig(config, {
      // The workshop and owner source use the automatic JSX runtime. Keep
      // Vite's transform explicit rather than relying on per-file discovery
      // of the typecheck-only tsconfig.storybook.json.
      esbuild: { jsx: "automatic", jsxImportSource: "react" },
      resolve: {
        alias: Object.entries(sourceEntries).map(([name, relative]) => ({
          // Exact match: package-root aliases must not swallow /host,
          // /semantic, /core or the real i18n JSON catalog export.
          find: new RegExp(`^${name}$`),
          replacement: fileURLToPath(
            new URL(`../${relative}`, import.meta.url),
          ),
        })),
        dedupe: ["react", "react-dom", "react-hook-form", "@xyflow/react"],
      },
      optimizeDeps: {
        exclude: Object.keys(sourceEntries),
      },
    });

    // Storybook is a browser-only environment. React Server Component
    // directives are intentionally ignored by its production bundler.
    // Preserve these directives in source and published package builds.
    mergedConfig.build ??= {};
    mergedConfig.build.rollupOptions ??= {};

    const previousOnWarn = mergedConfig.build.rollupOptions.onwarn;

    mergedConfig.build.rollupOptions.onwarn = (
      warning: RollupWarning,
      defaultHandler: (warning: string | RollupWarning) => void,
    ) => {
      const id = warning.id?.replace(/\\/g, "/") ?? "";

      // Expected RSC directive warnings from both workspace modules
      // and third-party React dependencies.
      if (
        warning.code === "MODULE_LEVEL_DIRECTIVE" &&
        /["']use client["']/.test(warning.message)
      ) {
        return;
      }

      // Known Rollup diagnostic when mapping directive warnings
      // at the beginning of transformed UI Kit modules.
      // https://github.com/vitejs/vite/issues/15012
      if (
        warning.code === "SOURCEMAP_ERROR" &&
        warning.pos === 0 &&
        warning.message.includes("Can't resolve original location") &&
        /(^|\/)packages\/ui-kit\/src\//.test(id)
      ) {
        return;
      }

      if (previousOnWarn) {
        previousOnWarn(warning, defaultHandler);
      } else {
        defaultHandler(warning);
      }
    };

    return mergedConfig;
  },
};

export default config;
