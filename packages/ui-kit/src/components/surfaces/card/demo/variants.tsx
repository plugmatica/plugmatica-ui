import { Card } from "@plugmatica/ui-kit";
import type * as React from "react";

const App: React.FC = () => (
  <div className="flex flex-col gap-8">
    <section className="space-y-4">
      <h3 className="text-lg font-semibold">Variants</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card variant="default" title="Default Variant">
          Default card styling.
        </Card>
        <Card variant="outline" title="Outline Variant">
          Card with a clear border.
        </Card>
        <Card variant="subtle" title="Subtle Variant">
          Subtle background, no border.
        </Card>
        <Card variant="ghost" title="Ghost Variant">
          No background or border until hover (if applicable).
        </Card>
        <Card variant="elevated" title="Elevated Variant">
          Card with a shadow for depth.
        </Card>
        <Card variant="panel" title="Panel Variant">
          Special panel styling.
        </Card>
      </div>
    </section>

    <section className="space-y-4">
      <h3 className="text-lg font-semibold">Density</h3>
      <div className="flex flex-col gap-4">
        <Card density="compact" title="Compact Card">
          Tighter spacing for dense plugin panels.
        </Card>
        <Card density="default" title="Default Card">
          Standard spacing for most platform surfaces.
        </Card>
        <Card density="relaxed" title="Relaxed Card">
          Generous spacing for content-heavy panels.
        </Card>
      </div>
    </section>
  </div>
);

export default App;
