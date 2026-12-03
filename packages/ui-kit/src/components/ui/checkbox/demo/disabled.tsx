import { Checkbox, Stack } from "@plugmatica/ui-kit";
import type * as React from "react";

const App: React.FC = () => (
  <Stack gap="md">
    <Checkbox disabled label="Disabled unchecked" />
    <Checkbox disabled checked label="Disabled checked" />
    <Checkbox
      disabled
      checked="indeterminate"
      label="Disabled indeterminate"
      description="Still communicates state visually."
    />
  </Stack>
);

export default App;
