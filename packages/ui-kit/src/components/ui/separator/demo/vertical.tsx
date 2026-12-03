import { Button, Separator, Stack, Typography } from "@plugmatica/ui-kit";
import * as React from "react";

/** Fixed toolbar separators and stretched dividers between taller content. */
export default function App() {
  const [pane, setPane] = React.useState<"overview" | "activity">("overview");

  return (
    <Stack width={512} gap="lg">
      <Stack direction="row" align="center" gap="md" wrap>
        <Button
          size="sm"
          variant={pane === "overview" ? "solid" : "outlined"}
          aria-pressed={pane === "overview"}
          onClick={() => setPane("overview")}
        >
          Overview
        </Button>
        <Separator orientation="vertical" stretch={false} decorative />
        <Button
          size="sm"
          variant={pane === "activity" ? "solid" : "outlined"}
          aria-pressed={pane === "activity"}
          onClick={() => setPane("activity")}
        >
          Activity
        </Button>
      </Stack>
      <Typography.Text as="p" role="status" size="sm" color="muted">
        {pane === "overview"
          ? "Overview: latest account summary."
          : "Activity: recent account events."}
      </Typography.Text>

      <Stack direction="row" align="center" gap="md">
        <Stack gap="xs" shrink>
          <Typography.Text weight="medium" size="sm">
            Assigned
          </Typography.Text>
          <Typography.Text as="p" size="sm" color="muted">
            Engineering and design
          </Typography.Text>
        </Stack>
        <Separator orientation="vertical" decorative />
        <Stack gap="xs" shrink>
          <Typography.Text weight="medium" size="sm">
            Updated
          </Typography.Text>
          <Typography.Text as="p" size="sm" color="muted">
            A moment ago
          </Typography.Text>
        </Stack>
      </Stack>
      <Typography.Text as="p" size="xs" color="muted">
        The first divider uses{" "}
        <Typography.Text as="span" color="inherit" weight="medium">
          stretch={"{false}"}
        </Typography.Text>{" "}
        to keep its token height; the second fills its flex row's cross-axis.
      </Typography.Text>
    </Stack>
  );
}
