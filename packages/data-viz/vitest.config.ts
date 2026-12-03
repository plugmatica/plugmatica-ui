import path from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "jsdom",
    setupFiles: ["./src/test/setup.ts"],
    include: ["src/**/*.test.{ts,tsx}"],
    passWithNoTests: false,
  },
  resolve: {
    dedupe: ["react", "react-dom", "@plugmatica/ui-kit"],
    alias: {
      "@plugmatica/data-viz": path.resolve(__dirname, "./src/index.ts"),
    },
  },
});
