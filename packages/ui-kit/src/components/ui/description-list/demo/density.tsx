import { DescriptionList } from "@plugmatica/ui-kit";
import type * as React from "react";

const items = [
  { label: "CPU Usage", value: "12%" },
  { label: "Memory Usage", value: "450MB / 2GB" },
  { label: "Uptime", value: "14 days, 5 hours" },
  { label: "Load Average", value: "0.05, 0.12, 0.15" },
];

const App: React.FC = () => (
  <div className="flex flex-col gap-8 p-4 max-w-md">
    <section className="space-y-4">
      <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
        Default Density
      </h3>
      <div className="border rounded-lg bg-card overflow-hidden">
        <DescriptionList items={items} fixedLabelWidth />
      </div>
    </section>

    <section className="space-y-4">
      <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
        Compact Density
      </h3>
      <div className="border rounded-lg bg-card overflow-hidden">
        <DescriptionList items={items} density="compact" fixedLabelWidth />
      </div>
    </section>
  </div>
);

export default App;
