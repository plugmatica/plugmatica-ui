import { Badge, Stack, Typography } from "@plugmatica/ui-kit";

/** Indicator geometry follows the public badge size presets. */
export default function BadgeScopedIndicatorsDemo() {
  return (
    <Stack direction="row" wrap align="start" gap="lg">
      {(["sm", "md", "lg"] as const).map((size) => (
        <Stack key={size} gap="sm" align="start">
          <Typography.Text size="xs" color="muted">
            {size} indicator
          </Typography.Text>
          <Badge size={size} variant="success" indicator="dot">
            Connected
          </Badge>
        </Stack>
      ))}
    </Stack>
  );
}
