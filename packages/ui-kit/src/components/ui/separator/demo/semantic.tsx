import { Button, Separator, Stack, Typography } from "@plugmatica/ui-kit";
import * as React from "react";

/** Semantic dividers have a role; decorative dividers are hidden from AT. */
export default function App() {
  const [decorative, setDecorative] = React.useState(false);

  return (
    <Stack width={448} gap="lg" align="start">
      <Stack role="region" aria-label="Account settings" gap="xs">
        <Typography.Text weight="medium">Account</Typography.Text>
        <Typography.Text as="p" size="sm" color="muted">
          Profile and sign-in settings.
        </Typography.Text>
      </Stack>

      <Separator
        decorative={decorative}
        aria-label={decorative ? undefined : "Account and security boundary"}
      />

      <Stack role="region" aria-label="Security settings" gap="xs">
        <Typography.Text weight="medium">Security</Typography.Text>
        <Typography.Text as="p" size="sm" color="muted">
          Sessions and authentication.
        </Typography.Text>
      </Stack>

      <Button
        variant="outlined"
        size="sm"
        onClick={() => setDecorative((value) => !value)}
      >
        Use {decorative ? "semantic" : "decorative"} separator
      </Button>
      <Typography.Text as="p" role="status" size="sm" color="muted">
        {decorative
          ? "Decorative: aria-hidden=true and no separator role."
          : 'Semantic: role="separator" with a descriptive accessible name.'}
      </Typography.Text>
    </Stack>
  );
}
