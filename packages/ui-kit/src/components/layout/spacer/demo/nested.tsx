import {
  Badge,
  Button,
  Card,
  Container,
  Spacer,
  Stack,
  Typography,
} from "@plugmatica/ui-kit";
import * as React from "react";

export default function NestedSpacerDemo() {
  const [showDetails, setShowDetails] = React.useState(false);
  const detailsId = React.useId();

  return (
    <Container size="sm" padding="none">
      <Card>
        <Stack direction="row" gap="sm" align="center" justify="between" wrap>
          <Stack direction="row" gap="none" align="center" wrap>
            <Typography.Text as="strong" size="sm" weight="semibold">
              Project Atlas
            </Typography.Text>
            <Spacer axis="x" size="sm" />
            <Badge variant="secondary">Active</Badge>
          </Stack>
          <Button
            size="sm"
            variant="outlined"
            aria-expanded={showDetails}
            aria-controls={detailsId}
            onClick={() => setShowDetails((open) => !open)}
          >
            {showDetails ? "Hide" : "Details"}
          </Button>
        </Stack>
        <Spacer axis="y" size="lg" />
        <Typography.Text as="p" size="sm" color="muted">
          The header uses a fixed horizontal Spacer and Stack justification; the
          content below uses a vertical spacer between sections.
        </Typography.Text>
        <Stack id={detailsId} hidden={!showDetails} gap="none">
          <Spacer axis="y" size="sm" />
          <Typography.Text as="p" role="status" size="sm">
            Local preview: Atlas is active and has three collaborators.
          </Typography.Text>
        </Stack>
      </Card>
    </Container>
  );
}
