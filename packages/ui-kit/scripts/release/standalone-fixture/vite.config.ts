import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// No workspace aliases or dedupe: physical installed dependency identity is
// checked separately, rather than hiding a bad package graph in the bundler.
export default defineConfig({
  plugins: [react()],
  build: { manifest: true, sourcemap: true },
});
