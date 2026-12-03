import * as React from "react";
import type { Preview } from "@storybook/react-vite";
// Compiled from the actual public entrypoint (components.css by default).
// No workshop utility scan or raw UI component stylesheet imports.
import "./.generated/ui.css";
import "@xyflow/react/dist/style.css";
import "../packages/graph/src/styles.css";
import { WorkshopProviders } from "./providers";

function WorkshopFrame({
  theme,
  children,
}: {
  theme: "light" | "dark";
  children: React.ReactNode;
}) {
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
  return (
    <WorkshopProviders>
      <div
        data-theme={theme}
        style={{
          boxSizing: "border-box",
          minHeight: "100%",
          padding: "1rem",
          background: "hsl(var(--pm-background))",
          color: "hsl(var(--pm-foreground))",
          fontFamily: "var(--pm-font-sans)",
          fontSize: "var(--pm-text-md)",
        }}
      >
        {children}
      </div>
    </WorkshopProviders>
  );
}

const preview: Preview = {
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
    controls: { disable: true },
    actions: { disable: true },
    interactions: { disable: true },
  },
  globalTypes: {
    theme: {
      description: "Plugmatica theme",
      toolbar: {
        icon: "paintbrush",
        items: ["light", "dark"],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: { theme: "light" },
  decorators: [
    (Story, context) => (
      <WorkshopFrame
        theme={context.globals.theme === "dark" ? "dark" : "light"}
      >
        <Story />
      </WorkshopFrame>
    ),
  ],
};
export default preview;
