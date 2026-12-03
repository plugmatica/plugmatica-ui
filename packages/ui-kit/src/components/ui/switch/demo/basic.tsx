import * as React from "react";
import { Stack, Switch, Typography } from "@plugmatica/ui-kit";

const App = () => {
  const [enabled, setEnabled] = React.useState(true);

  return (
    <Stack gap="sm">
      <Switch
        label="Show activity summaries"
        checked={enabled}
        onCheckedChange={setEnabled}
      />
      <Typography.Text as="p" size="sm" color="muted" role="status">
        Activity summaries are {enabled ? "on" : "off"} in this preview.
      </Typography.Text>
    </Stack>
  );
};

export default App;
