import { Badge } from "@plugmatica/ui-kit";
import type * as React from "react";

const App: React.FC = () => (
  <>
    <div className="flex flex-wrap items-center gap-3">
      <Badge>Default</Badge>
      <Badge variant="secondary">Secondary</Badge>
      <Badge variant="success">Success</Badge>
      <Badge variant="warning">Warning</Badge>
      <Badge variant="info">Info</Badge>
      <Badge variant="destructive">Destructive</Badge>
      <Badge variant="outline">Outline</Badge>
    </div>

    <div className="flex flex-wrap items-center gap-3 mt-4">
      <Badge size="sm">Small</Badge>
      <Badge size="md">Medium</Badge>
      <Badge size="lg">Large</Badge>
    </div>

    <div className="flex flex-wrap items-center gap-3 mt-4">
      <span className="text-sm text-muted-foreground">Single-digit count:</span>
      <Badge variant="destructive">3</Badge>
      <span className="text-sm text-muted-foreground">Multi-digit count:</span>
      <Badge variant="destructive">12</Badge>
    </div>
  </>
);

export default App;
