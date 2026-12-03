import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    passWithNoTests: false,
    server: {
      deps: {
        inline: [
          "@plugmatica/ui-kit",
          "@plugmatica/i18n",
          "@plugmatica/data-viz",
          "@plugmatica/graph",
        ],
      },
    },
  },
});
