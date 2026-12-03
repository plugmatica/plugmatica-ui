import { Banner, Button, Stack, Typography } from "@plugmatica/ui-kit";
import * as React from "react";

/** Feedback after a local state transition, not an external save. */
export default function BannerSuccessDemo() {
  const [saved, setSaved] = React.useState(false);

  return (
    <Stack gap="md" align="start">
      <Button size="sm" onClick={() => setSaved(true)} disabled={saved}>
        Save draft locally
      </Button>
      {saved ? (
        <>
          <Banner
            role="status"
            variant="success"
            title="Draft saved in this example"
            description="The local draft state changed. No data was sent to a server."
          />
          <Button size="sm" variant="outlined" onClick={() => setSaved(false)}>
            Edit draft again
          </Button>
        </>
      ) : (
        <Typography.Text as="p" role="status">
          Draft has unsaved changes.
        </Typography.Text>
      )}
    </Stack>
  );
}
