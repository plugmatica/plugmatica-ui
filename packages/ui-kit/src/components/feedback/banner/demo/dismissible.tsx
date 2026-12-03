import { Banner, Button, Stack, Typography } from "@plugmatica/ui-kit";
import * as React from "react";

/** Dismissal belongs to the consumer; Banner calls onClose but owns no visibility state. */
export default function DismissibleBannerDemo() {
  const [visible, setVisible] = React.useState(true);

  return visible ? (
    <Banner
      variant="warning"
      title="Partial outage (demo)"
      description="Some sample integrations may be delayed."
      onClose={() => setVisible(false)}
    />
  ) : (
    <Stack gap="md" align="start">
      <Typography.Text as="p" role="status">
        Banner dismissed in this example.
      </Typography.Text>
      <Button size="sm" onClick={() => setVisible(true)}>
        Show banner again
      </Button>
    </Stack>
  );
}
