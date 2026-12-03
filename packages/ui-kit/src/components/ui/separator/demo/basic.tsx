import { Separator, Stack, Typography } from "@plugmatica/ui-kit";
import * as React from "react";

/**
 * Basic horizontal separator between sections.
 */
const App = () => (
  <Stack gap="lg">
    <Typography.Text weight="medium" size="sm">
      Section one
    </Typography.Text>
    <Typography.Text as="p" size="sm" color="muted">
      This section is separated from the next using{" "}
      <Typography.Text as="span" weight="medium" color="inherit">
        Separator
      </Typography.Text>
      .
    </Typography.Text>

    <Separator />

    <Typography.Text weight="medium" size="sm">
      Section two
    </Typography.Text>
    <Typography.Text as="p" size="sm" color="muted">
      Use separators to visually group related content without adding extra
      chrome.
    </Typography.Text>
  </Stack>
);

export default App;
