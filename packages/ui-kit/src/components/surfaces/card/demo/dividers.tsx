import { Badge, Card, Grid, Typography } from "@plugmatica/ui-kit";
import type * as React from "react";

const App: React.FC = () => (
  <Grid layout="auto-fit" minItemWidth={240} gap="md">
    <Card
      title="Structured panel"
      description="Header and footer are visually separated."
      dividers="both"
      footer={
        <Typography.Text size="xs" color="muted">
          Updated just now
        </Typography.Text>
      }
    >
      <Typography.Text as="p" size="sm" color="muted">
        Use dividers when a card behaves like a plugin panel with persistent
        header, content, and footer regions.
      </Typography.Text>
    </Card>

    <Card
      title="Soft grouping"
      description="Content reads as one grouped surface."
      dividers="none"
      footer={
        <Typography.Text size="xs" color="muted">
          Optional footer
        </Typography.Text>
      }
    >
      <Typography.Text as="p" size="sm" color="muted">
        Disable dividers when the content should feel more editorial or less
        chrome-heavy.
      </Typography.Text>
    </Card>

    <Card
      title="Footer-only history"
      dividers="footer"
      footer={
        <Typography.Text size="xs" color="muted">
          3 prior changes
        </Typography.Text>
      }
    >
      <Typography.Text as="p" size="sm" color="muted">
        Footer separators can be independent of the header.
      </Typography.Text>
    </Card>

    <Card
      dividers="header"
      actions={<Badge variant="warning">Service unavailable</Badge>}
    >
      <Typography.Text as="p" size="sm" color="muted">
        Header chrome belongs to the whole semantic row. The divider remains
        continuous even when only the right-side action region is populated.
      </Typography.Text>
    </Card>
  </Grid>
);

export default App;
