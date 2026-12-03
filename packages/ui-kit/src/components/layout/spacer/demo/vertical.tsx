import {
  Button,
  Card,
  Container,
  Spacer,
  Stack,
  Typography,
} from "@plugmatica/ui-kit";
import * as React from "react";

export default function VerticalSpacerDemo() {
  const [checks, setChecks] = React.useState(0);

  return (
    <Container size="sm" padding="none">
      <Card title="Vertical spacing">
        <Stack gap="none" align="start">
          <Typography.Text as="p" size="sm" color="muted">
            Spacer defaults to the vertical (y) axis. Each size resolves through
            the shared layout spacing scale.
          </Typography.Text>
          <Spacer size="sm" />
          <Typography.Text as="p" size="sm">
            Small gap: the supporting release note stays close to its heading.
          </Typography.Text>
          <Spacer size="md" />
          <Button size="sm" onClick={() => setChecks((count) => count + 1)}>
            Run local check
          </Button>
          <Spacer size="lg" />
          <Typography.Text
            as="p"
            role="status"
            aria-live="polite"
            size="sm"
            color="muted"
          >
            {checks === 0
              ? "No checks run yet."
              : `${checks} local ${checks === 1 ? "check" : "checks"} completed.`}
          </Typography.Text>
        </Stack>
      </Card>
    </Container>
  );
}
