import * as React from "react";
import type { Preview } from "@storybook/react-vite";
// Load the canonical compiled stylesheet before importing live UI providers.
// preview-head.html fixes the layer order even when Vite evaluates imports first.
import "./.generated/ui.css";
import "@xyflow/react/dist/style.css";
import "../packages/graph/src/styles.css";
import { WorkshopProviders } from "./providers";

function WorkshopFrame({ theme, children }: { theme: "light" | "dark"; children: React.ReactNode }) {
  React.useLayoutEffect(() => {
    // Portal-based dialogs, popovers and chart theme detection use the document
    // root as well as the canvas. Restore it when the decorator unmounts.
    const html = document.documentElement;
    const previous = html.getAttribute("data-theme");
    html.setAttribute("data-theme", theme);
    return () => {
      if (previous === null) html.removeAttribute("data-theme");
      else html.setAttribute("data-theme", previous);
    };
  }, [theme]);
  return <WorkshopProviders>
    <div data-theme={theme} style={{ minHeight: "100%", padding: "1rem", background: "hsl(var(--pm-background))", color: "hsl(var(--pm-foreground))" }}>
      {children}
    </div>
  </WorkshopProviders>;
}

const preview: Preview = {
  tags: ["autodocs"],
  parameters: { layout: "fullscreen", controls: { disable: true }, actions: { disable: true }, interactions: { disable: true } },
  globalTypes: {
    theme: { description: "Plugmatica theme", toolbar: { icon: "paintbrush", items: ["light", "dark"], dynamicTitle: true } },
  },
  initialGlobals: { theme: "light" },
  decorators: [(Story, context) => <WorkshopFrame theme={context.globals.theme === "dark" ? "dark" : "light"}><Story /></WorkshopFrame>],
};
export default preview;
