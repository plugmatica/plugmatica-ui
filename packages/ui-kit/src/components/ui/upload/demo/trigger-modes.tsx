import { Upload, Stack, Typography } from "@plugmatica/ui-kit";

export default function UploadTriggerModesDemo() {
  return (
    <Stack width={512} shrink gap="lg">
      <Stack gap="sm">
        <Typography.Text as="h3" size="sm" weight="medium">
          Drop zone: choose or drag files
        </Typography.Text>
        <Upload multiple />
      </Stack>
      <Stack gap="sm">
        <Typography.Text as="h3" size="sm" weight="medium">
          Compact selector: choose files only
        </Typography.Text>
        <Upload dragAndDrop={false} />
      </Stack>
      <Typography.Text as="p" size="sm" color="muted">
        Both modes use a native file input. Dropping is enabled only for the
        first control; selected names appear beneath each trigger. Neither
        control sends files.
      </Typography.Text>
    </Stack>
  );
}
