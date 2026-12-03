import {
  Button,
  Progress,
  type ProgressColor,
  Stack,
  Typography,
} from "@plugmatica/ui-kit";
import * as React from "react";

const colors: ProgressColor[] = [
  "primary",
  "success",
  "warning",
  "destructive",
];

export default function CircularProgressDemo() {
  const [size, setSize] = React.useState(56);
  const [thickness, setThickness] = React.useState(2);

  return (
    <Stack role="region" aria-label="Circular progress appearance" gap="lg">
      <Stack direction="row" wrap align="center" gap="lg">
        <Progress
          type="circular"
          value={75}
          size={size}
          thickness={thickness}
          showValue
          aria-label="Release readiness preview"
        />
        <Stack gap="sm" shrink>
          <Typography.Text as="p" size="sm" color="muted">
            Diameter: {size}px. Stroke: {thickness}px.
          </Typography.Text>
          <Stack direction="row" wrap gap="sm">
            <Button
              size="sm"
              variant="outlined"
              onClick={() => setSize((current) => (current === 56 ? 80 : 56))}
            >
              Toggle diameter
            </Button>
            <Button
              size="sm"
              variant="outlined"
              onClick={() => setThickness((current) => (current === 2 ? 6 : 2))}
            >
              Toggle stroke
            </Button>
          </Stack>
        </Stack>
      </Stack>
      <Typography.Text as="h4" size="sm" weight="semibold">
        Semantic ring colours at 75% completion
      </Typography.Text>
      <Stack direction="row" wrap align="center" gap="lg">
        {colors.map((color) => (
          <Stack key={color} align="center" gap="sm">
            <Progress
              type="circular"
              value={75}
              color={color}
              size={48}
              aria-label={`${color} sample progress`}
            />
            <Typography.Text size="xs" color="muted">
              {color}
            </Typography.Text>
          </Stack>
        ))}
      </Stack>
    </Stack>
  );
}
