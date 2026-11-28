import { Badge } from "@plugmatica/ui-kit";
import type React from "react";

const App: React.FC = () => (
  <span className="text-sm text-muted-foreground space-x-2">
    <span>Current plan:</span>
    <Badge>Pro</Badge>
    <Badge variant="outline">Billed monthly</Badge>
  </span>
);

export default App;
