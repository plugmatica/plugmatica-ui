import * as React from "react";
import { Button, Card, Grid, Stack, Typography } from "@plugmatica/ui-kit";

export default function CardContentLayoutDemo() {
  const [refreshes, setRefreshes] = React.useState(0);
  const metrics = [
    { label: "Healthy", value: 8 + (refreshes % 2), color: "success" },
    { label: "Warnings", value: 3 - (refreshes % 2), color: "warning" },
    { label: "Error", value: 1, color: "danger" },
  ] as const;
  return (
    <Card
      title="Embedded data surface"
      description="The body owns its full-bleed layout while Card owns header and footer chrome."
      actions={
        <Button
          size="sm"
          variant="text"
          onClick={() => setRefreshes((count) => count + 1)}
        >
          Refresh sample
        </Button>
      }
      contentInset="none"
      dividers="both"
      footer={
        <Typography.Text role="status" size="xs" color="muted">
          12 local sample records · refreshed {refreshes} times
        </Typography.Text>
      }
    >
      <Grid cols={3} gap="none">
        {metrics.map((metric) => (
          <Card
            key={metric.label}
            variant="subtle"
            density="compact"
            dividers="none"
          >
            <Stack gap="xs" align="center">
              <Typography.Text size="lg" weight="semibold" color={metric.color}>
                {metric.value}
              </Typography.Text>
              <Typography.Text size="sm">{metric.label}</Typography.Text>
            </Stack>
          </Card>
        ))}
      </Grid>
    </Card>
  );
}
