import { Avatar, Stack, Typography } from "@plugmatica/ui-kit";

export default function AvatarShapesDemo() {
  return (
    <Stack direction="row" wrap align="center" gap="lg">
      <Stack align="center" gap="sm">
        <Avatar shape="circle" alt="Alex Morgan" fallback="AM" />
        <Typography.Text size="xs" color="muted">
          Person · circle
        </Typography.Text>
      </Stack>
      <Stack align="center" gap="sm">
        <Avatar shape="square" alt="Acme Studio" fallback="AS" />
        <Typography.Text size="xs" color="muted">
          Team · square
        </Typography.Text>
      </Stack>
    </Stack>
  );
}
