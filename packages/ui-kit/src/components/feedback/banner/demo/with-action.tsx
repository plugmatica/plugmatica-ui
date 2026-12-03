import { Banner, Button, Stack, Typography } from "@plugmatica/ui-kit";
import * as React from "react";

/** Demonstrates an action inside Banner and a reversible local outcome. */
export default function BannerActionDemo() {
  const [applied, setApplied] = React.useState(false);

  return (
    <Stack gap="md" align="start">
      <Banner
        variant={applied ? "success" : "info"}
        title={applied ? "Update applied in the demo" : "New version available"}
        description={
          applied
            ? "The sample version state has changed locally; the app has not restarted."
            : "A sample update is ready. Use the action to simulate applying it."
        }
        action={
          <Button size="sm" onClick={() => setApplied((value) => !value)}>
            {applied ? "Reset example" : "Apply sample update"}
          </Button>
        }
      />
      <Typography.Text as="p" role="status">
        {applied
          ? "Sample version: updated"
          : "Sample version: update available"}
      </Typography.Text>
    </Stack>
  );
}
