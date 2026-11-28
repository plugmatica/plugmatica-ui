import { Checkbox } from "@plugmatica/ui-kit";
import type * as React from "react";

const App: React.FC = () => (
  <div className="grid gap-3">
    <Checkbox disabled label="Disabled unchecked" />
    <Checkbox disabled checked label="Disabled checked" />
    <Checkbox
      disabled
      checked="indeterminate"
      label="Disabled indeterminate"
      description="Still communicates state visually."
    />
  </div>
);

export default App;
