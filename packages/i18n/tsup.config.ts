import { defineConfig } from "tsup";

export default defineConfig({
  entry: {
    index: "src/index.ts",
    core: "src/core.ts",
  },

  format: ["esm"],

  target: "es2022",

  platform: "neutral",

  dts: true,

  sourcemap: true,

  // Important: never remove declarations while another package is watching.
  clean: false,

  /**
   * Important.
   *
   * We want index.js and core.js to be independently consumable
   * package entry points.
   *
   * In particular, @plugmatica/plugin-build/vite imports
   * @plugmatica/i18n/core directly from Node while Vite loads its
   * config.
   *
   * Do not create shared runtime chunks between the entries.
   */
  splitting: false,

  treeshake: true,

  external: [
    "react",
    "react-dom",
    "react/jsx-runtime",
    "react/jsx-dev-runtime",
  ],
});
