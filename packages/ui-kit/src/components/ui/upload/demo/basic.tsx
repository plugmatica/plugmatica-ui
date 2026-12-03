import {
  Upload,
  Button,
  type UploadFile,
  type UploadRejection,
  Stack,
  Typography,
} from "@plugmatica/ui-kit";
import * as React from "react";

export default function BasicUploadDemo() {
  const [files, setFiles] = React.useState<UploadFile[]>([]);
  const [rejected, setRejected] = React.useState<UploadRejection[]>([]);
  return (
    <Stack width={448} shrink gap="md">
      <Upload
        value={files}
        onValueChange={(next) => {
          setFiles(next);
          setRejected([]);
        }}
        onReject={setRejected}
        accept="image/*,.pdf"
        maxSize={10 * 1024 * 1024}
      />
      <Typography.Text as="p" size="sm" color="muted" role="status">
        {files[0]
          ? `Selected ${files[0].name} (${files[0].size ?? 0} bytes)`
          : "No attachment selected"}
        . File selection is local; no upload starts automatically.
      </Typography.Text>
      {rejected.length ? (
        <Typography.Text as="p" size="sm" color="danger" role="alert">
          {rejected[0].message}
        </Typography.Text>
      ) : null}
      {files.length > 0 && (
        <Stack direction="row" wrap>
          <Button size="sm" variant="outlined" onClick={() => setFiles([])}>
            Clear attachment
          </Button>
        </Stack>
      )}
    </Stack>
  );
}
