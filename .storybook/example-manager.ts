import { createElement } from "react";
import { addons, types } from "storybook/manager-api";
import { AddonPanel } from "storybook/internal/components";
import { ExampleCodePanel, ExampleApiPanel } from "./example-panels";

// This is a UI-local manager addon, not part of any published package.
const id = "plugmatica/example-inspector";
addons.register(id, () => {
  addons.add(`${id}/code`, {
    type: types.PANEL,
    title: "Code",
    render: ({ active }) =>
      createElement(AddonPanel, {
        active: active ?? false,
        children: createElement(ExampleCodePanel),
      }),
  });
  addons.add(`${id}/api`, {
    type: types.PANEL,
    title: "API",
    render: ({ active }) =>
      createElement(AddonPanel, {
        active: active ?? false,
        children: createElement(ExampleApiPanel),
      }),
  });
});
