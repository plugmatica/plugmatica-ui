import { defineConfig } from "tsup";
const entries = {
  index: "src/index.ts",
  host: "src/host.ts",
  semantic: "src/semantic.ts",
};
export default defineConfig({
  entry: entries,
  format: ["esm"],
  target: "es2022",
  // This library externalizes @plugmatica/i18n, including its JSON catalogues.
  // Unlike an app bundle, the published ESM therefore *must* retain the
  // `with { type: "json" }` attribute for Node ESM/SSR consumers. Esbuild
  // otherwise removes import attributes when lowering to ES2022.
  esbuildOptions(options) {
    options.supported = { ...options.supported, "import-attributes": true };
  },
  platform: "browser",
  dts: false,
  sourcemap: true,
  clean: false,
  outDir: "dist",
  bundle: true,
  splitting: true,
  // Esbuild already tree-shakes bundled code. tsup's optional secondary
  // Rollup pass currently drops/rewrites `with { type: "json" }` on the
  // external i18n catalogue, breaking the published Node ESM bundle.
  // Retain esbuild tree-shaking but skip that incompatible extra pass.
  // verify:contents checks the emitted publication files for missing JSON attributes.
  treeshake: false,
  external: [
    "react",
    "react-dom",
    "react/jsx-runtime",
    "react/jsx-dev-runtime",
    "@plugmatica/semantic-contracts",
    "@plugmatica/i18n",
    "react-hook-form",
  ],
});
