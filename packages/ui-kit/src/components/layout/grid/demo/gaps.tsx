import * as React from "react";
import {
  Card,
  Grid,
  Select,
  Stack,
  Text,
  type GridGap,
} from "@plugmatica/ui-kit";

const gapOptions: { value: GridGap; token: string }[] = [
  { value: "none", token: "0" },
  { value: "sm", token: "--pm-space-3" },
  { value: "md", token: "--pm-space-4" },
  { value: "lg", token: "--pm-space-6" },
  { value: "xl", token: "--pm-space-8" },
];

export default function GridGapsDemo() {
  const [gap, setGap] = React.useState<GridGap>("md");
  const fieldId = React.useId();
  const gridId = React.useId();
  const selected = gapOptions.find((option) => option.value === gap)!;

  return (
    <Stack gap="md" role="region" aria-label="Grid spacing tokens">
      <Stack align="start" gap="xs">
        <Text as="label" htmlFor={fieldId} size="sm" weight="medium">
          Gap preset
        </Text>
        <Select
          aria-label="Gap preset"
          triggerProps={{ id: fieldId }}
          value={gap}
          options={gapOptions.map((option) => ({
            value: option.value,
            label: option.value,
          }))}
          onValueChange={(value) => setGap(value as GridGap)}
        />
      </Stack>
      <Text color="muted">
        The{" "}
        <Text as="strong" color="inherit" weight="medium">
          {gap}
        </Text>{" "}
        preset uses{" "}
        <Text as="strong" color="inherit" weight="medium">
          {selected.token}
        </Text>{" "}
        for both row and column gaps.
      </Text>
      <Grid
        id={gridId}
        cols={3}
        gap={gap}
        aria-label={`Grid with ${gap} spacing`}
      >
        {Array.from({ length: 6 }, (_, index) => (
          <Card key={index} density="compact" variant="subtle">
            <Stack align="center">
              <Text>{index + 1}</Text>
            </Stack>
          </Card>
        ))}
      </Grid>
    </Stack>
  );
}
