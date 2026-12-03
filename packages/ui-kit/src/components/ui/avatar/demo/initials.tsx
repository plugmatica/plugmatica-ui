import { Avatar, getInitials, Stack } from "@plugmatica/ui-kit";
import type * as React from "react";

const App: React.FC = () => (
  <Stack direction="row" wrap align="center" gap="lg">
    <Avatar alt="Jane Doe" fallback={getInitials("Jane Doe")} />
    <Avatar alt="Alex Taylor" fallback={getInitials("Alex Taylor")} />
    <Avatar alt="Single" fallback={getInitials("Single")} />
  </Stack>
);

export default App;
