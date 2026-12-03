import { Badge, Typography } from "@plugmatica/ui-kit";
import type React from "react";

const App: React.FC = () => (
  <Typography.Text as="p" size="sm" color="muted">
    Current plan: <Badge>Pro</Badge>{" "}
    <Badge variant="outline">Billed monthly</Badge>
  </Typography.Text>
);

export default App;
