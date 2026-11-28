import { DescriptionList } from "@plugmatica/ui-kit";
import type * as React from "react";

const items = [
  {
    label: "Bio",
    value:
      "Software engineer at Plugmatica, focusing on UI/UX and modular systems.",
  },
  {
    label: "Interests",
    value: "Rust, React, WASM, and open-source development.",
  },
];

const App: React.FC = () => (
  <div className="p-4 max-w-lg border rounded-lg bg-card">
    <DescriptionList items={items} orientation="vertical" />
  </div>
);

export default App;
