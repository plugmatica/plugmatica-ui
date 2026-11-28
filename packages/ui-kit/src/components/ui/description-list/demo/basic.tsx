import { DescriptionList } from "@plugmatica/ui-kit";
import type * as React from "react";

const items = [
  { label: "Component Name", value: "DescriptionList" },
  { label: "Category", value: "Data Display" },
  { label: "Version", value: "0.0.1" },
  { label: "Status", value: "Stable" },
];

const App: React.FC = () => (
  <div className="p-4 max-w-md border rounded-lg bg-card">
    <DescriptionList items={items} fixedLabelWidth />
  </div>
);

export default App;
