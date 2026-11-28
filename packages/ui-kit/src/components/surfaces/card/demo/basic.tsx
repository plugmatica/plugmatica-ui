import { Card } from "@plugmatica/ui-kit";
import type * as React from "react";

const App: React.FC = () => (
  <Card
    title="Basic card"
    description="A simple card with a title, description and body content."
  >
    <p className="text-sm text-muted-foreground">
      Use cards to group related content and actions. They are ideal for small
      dashboards, settings panels, and feature highlights.
    </p>
  </Card>
);

export default App;
