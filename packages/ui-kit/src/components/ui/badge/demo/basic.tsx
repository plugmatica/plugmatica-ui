import { Badge, Stack, Typography } from "@plugmatica/ui-kit";
import type * as React from "react";

const App: React.FC = () => (
  <Stack gap="lg">
    <Stack direction="row" wrap align="center" gap="md">
      <Badge>Default</Badge>
      <Badge variant="secondary">Secondary</Badge>
      <Badge variant="success">Success</Badge>
      <Badge variant="warning">Warning</Badge>
      <Badge variant="info">Info</Badge>
      <Badge variant="destructive">Destructive</Badge>
      <Badge variant="outline">Outline</Badge>
    </Stack>

    <Stack direction="row" wrap align="center" gap="md">
      <Badge size="sm">Small</Badge>
      <Badge size="md">Medium</Badge>
      <Badge size="lg">Large</Badge>
    </Stack>

    <Stack direction="row" wrap align="center" gap="md">
      <Typography.Text size="sm" color="muted">
        Single-digit count:
      </Typography.Text>
      <Badge variant="destructive">3</Badge>
      <Typography.Text size="sm" color="muted">
        Multi-digit count:
      </Typography.Text>
      <Badge variant="destructive">12</Badge>
    </Stack>
  </Stack>
);

export default App;
