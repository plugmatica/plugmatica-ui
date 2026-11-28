import { Avatar, getInitials } from "@plugmatica/ui-kit";
import type * as React from "react";

const App: React.FC = () => (
  <div className="flex flex-wrap items-center gap-4">
    <Avatar alt="Jane Doe" fallback={getInitials("Jane Doe")} />
    <Avatar alt="Alex Taylor" fallback={getInitials("Alex Taylor")} />
    <Avatar alt="Single" fallback={getInitials("Single")} />
  </div>
);

export default App;
