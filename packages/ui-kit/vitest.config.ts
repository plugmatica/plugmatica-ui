import react from "@vitejs/plugin-react";
import path from "node:path";
import { defineConfig } from "vitest/config";
import {
  reactVitestExternalDependencies,
  resolveReactVitestAliases,
} from "../../scripts/vitest/react-vitest-identity.mjs";

export default defineConfig({
  plugins: [react()],

  test: {
    globals: true,
    environment: "jsdom",
    server: {
      deps: {
        external: reactVitestExternalDependencies,
        // In a pnpm workspace these hook owners can otherwise
        // load a second native React dispatcher. Inline them through Vite,
        // retaining React, React DOM and Testing Library on one CJS boundary.
        // Covers Calendar/DnD, DataTable, Timeline and Resizable. Do not
        // inline React itself or weaken their existing behavioral tests.
        inline: [
          /@dnd-kit\//,
          "@tanstack/react-table",
          "@tanstack/react-virtual",
          "react-resizable-panels",
        ],
      },
    },
    setupFiles: ["./src/test/setup.ts"],

    include: ["src/**/*.test.{ts,tsx}"],

    coverage: {
      provider: "v8",

      reporter: ["text", "json", "html"],

      include: ["src/components/**/*.{ts,tsx}"],

      exclude: [
        "src/components/**/index.ts",
        "src/components/**/*.test.{ts,tsx}",
        "src/components/**/demo/**",
      ],
    },
  },

  resolve: {
    /**
     * Important for workspace development/tests.
     *
     * UI-kit must consume the same React/i18n package
     * instances as its host.
     */
    dedupe: ["react", "react-dom", "react-hook-form", "@plugmatica/i18n"],

    alias: {
      ...resolveReactVitestAliases(__dirname),
      "@plugmatica/ui-kit/host": path.resolve(__dirname, "./src/host.ts"),
      "@plugmatica/ui-kit": path.resolve(__dirname, "./src/index.ts"),
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
