import { defineConfig } from "vitest/config";
import path from "node:path";
import {
  reactVitestExternalDependencies,
  resolveReactVitestAliases,
} from "../../scripts/vitest/react-vitest-identity.mjs";

/**
 * The graph, UI Kit, React Flow and Radix controls are mounted by the same
 * Testing Library renderer. Root and OSS pnpm stores must not each supply
 * their own copy of React's hook dispatcher during this test run.
 */
export default defineConfig({
  resolve: {
    alias: {
      ...resolveReactVitestAliases(import.meta.dirname),
      // Unit tests exercise Graph source with the actual UI Kit source; the
      // published-package (dist) boundary remains a separate build/pack gate.
      "@plugmatica/ui-kit": path.resolve(
        import.meta.dirname,
        "../ui-kit/src/index.ts",
      ),
    },
    // Dedupe resolves from Graph's root, not from the importing package.
    // Only Graph's own shared peers belong here. UI Kit resolves its i18n
    // peer and React Flow resolves Zustand from their own installed closures;
    // neither transitive dependency is guaranteed to exist at Graph's root.
    dedupe: ["react", "react-dom", "@xyflow/react", "@plugmatica/ui-kit"],
  },
  test: {
    globals: true,
    environment: "jsdom",
    restoreMocks: true,
    server: {
      deps: {
        external: reactVitestExternalDependencies,
        // Inlined React consumers must resolve the renderer-anchored aliases.
        // Keep the React/DOM/Testing Library implementations external/native.
        inline: [
          "@plugmatica/ui-kit",
          "@plugmatica/i18n",
          "@xyflow/react",
          "@xyflow/system",
          "zustand",
          "react-resizable-panels",
          "@tanstack/react-table",
          "@tanstack/react-virtual",
          /@dnd-kit\//,
          /@radix-ui\//,
        ],
      },
    },
  },
});
