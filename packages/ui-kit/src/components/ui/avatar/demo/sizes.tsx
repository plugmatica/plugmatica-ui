import { Avatar, type AvatarSize, Stack, Typography } from "@plugmatica/ui-kit";

export default function AvatarSizesDemo() {
  const sizes: AvatarSize[] = ["sm", "md", "lg", "xl"];
  return (
    <Stack direction="row" wrap align="end" gap="lg">
      {sizes.map((size) => (
        <Stack key={size} align="center" gap="sm">
          <Avatar size={size} alt="Alex Morgan" fallback="AM" />
          <Typography.Text size="xs" color="muted">
            {size}
          </Typography.Text>
        </Stack>
      ))}
    </Stack>
  );
}
