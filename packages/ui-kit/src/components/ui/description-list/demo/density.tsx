import { Stack, Typography, Card, DescriptionList } from "@plugmatica/ui-kit";
import type * as React from "react";

const items = [
  { label: "CPU Usage", value: "12%" },
  { label: "Memory Usage", value: "450MB / 2GB" },
  { label: "Uptime", value: "14 days, 5 hours" },
  { label: "Load Average", value: "0.05, 0.12, 0.15" },
];

const App: React.FC = () => (
  <Stack gap="xl" padding="lg" width={448}>
    <Stack gap="lg">
      <Typography.Text as="h3" size="sm" color="muted" weight="semibold">
        Default Density
      </Typography.Text>
      <Card variant="outline" contentInset="none">
        <DescriptionList items={items} fixedLabelWidth />
      </Card>
    </Stack>

    <Stack gap="lg">
      <Typography.Text as="h3" size="sm" color="muted" weight="semibold">
        Compact Density
      </Typography.Text>
      <Card variant="outline" contentInset="none">
        <DescriptionList items={items} density="compact" fixedLabelWidth />
      </Card>
    </Stack>
  </Stack>
);

export default App;
