import { Button, Stack, Typography } from "@plugmatica/ui-kit";
import { useState } from "react";

export default function ButtonAsLinkDemo() {
  const [lastAction, setLastAction] = useState("No button action yet");
  return (
    <Stack align="start" gap="md">
      <Stack direction="row" align="center" wrap gap="sm">
        <Button
          variant="link"
          onClick={() => setLastAction("Help opened (local demo)")}
        >
          Help (button action)
        </Button>
        <Button
          variant="link"
          color="destructive"
          onClick={() =>
            setLastAction("Delete confirmation requested (local demo)")
          }
        >
          Delete (button action)
        </Button>
      </Stack>
      <Typography.Text as="p" size="sm" role="status" aria-live="polite">
        {lastAction}
      </Typography.Text>
      <Button asChild variant="outlined">
        <a href="#button-link-example-target">
          Jump to example details (real anchor)
        </a>
      </Button>
      <Typography.Text
        as="p"
        size="sm"
        id="button-link-example-target"
        tabIndex={-1}
      >
        Anchor destination: the{" "}
        <Typography.Text as="strong" size="sm" weight="medium" color="inherit">
          asChild
        </Typography.Text>{" "}
        button renders an actual link with a working fragment target.
      </Typography.Text>
    </Stack>
  );
}
